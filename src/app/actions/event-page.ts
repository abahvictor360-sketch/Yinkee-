"use server";

import { revalidatePath } from "next/cache";
import { requireProfile } from "@/lib/auth";
import { getServerSupabase } from "@/lib/supabase/server";
import { eventAccess } from "@/lib/event-access";
import { supabaseUrl } from "@/lib/supabase/env";
import { isValidSlug } from "@/lib/format";
import { samplePages } from "@/lib/event-page";
import { sectionsByType, type EventType } from "@/lib/event-options";
import { cleanGames, cleanSocials, confettiTypes } from "@/lib/page-extras";

export type EditState = { status: "idle" } | { status: "saved"; slug: string; at: number } | { status: "error"; message: string; at: number };

const str = (v: unknown, max = 200) => (typeof v === "string" ? v.trim().slice(0, max) : "");
const reserved = new Set(samplePages.map((p) => p.slug));

/** Parse a JSON list from the form, keeping only the named string fields, trimmed and capped. */
function list<K extends string>(raw: FormDataEntryValue | null, keys: Record<K, number>, maxRows: number) {
  let parsed: unknown;
  try {
    parsed = JSON.parse(typeof raw === "string" ? raw : "[]");
  } catch {
    return [];
  }
  if (!Array.isArray(parsed)) return [];
  return parsed
    .slice(0, maxRows)
    .filter((r): r is Record<string, unknown> => !!r && typeof r === "object")
    .map((r) => Object.fromEntries((Object.keys(keys) as K[]).map((k) => [k, str(r[k], keys[k])])) as Record<K, string>);
}

/** Only photos from this project's public bucket are accepted. */
const photoPrefix = `${supabaseUrl}/storage/v1/object/public/event-media/`;
const isOurPhoto = (u: string) => !!supabaseUrl && u.startsWith(photoPrefix) && u.length <= 500;

export async function updateEventPage(prev: EditState, formData: FormData): Promise<EditState> {
  const fail = (message: string): EditState => ({ status: "error", message, at: Date.now() });
  const id = str(formData.get("id"), 40);
  await requireProfile(`/dashboard/events/${id}/edit`);
  const supabase = await getServerSupabase();
  if (!supabase) return fail("The database is not connected yet.");
  if (!/^[0-9a-f-]{36}$/.test(id)) return fail("Event not found.");

  const { data: current } = await supabase.from("events").select("id, host_id, slug, type").eq("id", id).maybeSingle();
  if (!current || !(await eventAccess(supabase, current.id)).canManage) return fail("Event not found.");
  const type = current.type as EventType;

  const title = str(formData.get("title"), 120);
  if (title.length < 2) return fail("Enter a name for your event.");
  const date = str(formData.get("date"), 10);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return fail("Choose the date.");
  const time = str(formData.get("time"), 5);
  if (time && !/^\d{2}:\d{2}$/.test(time)) return fail("Choose a valid start time.");

  const slug = str(formData.get("slug"), 60).toLowerCase();
  if (!isValidSlug(slug)) return fail("Your link can use lowercase letters, numbers and hyphens, 3 to 60 characters.");
  if (slug !== current.slug) {
    if (reserved.has(slug)) return fail("That link is taken. Try another.");
    const { data: clash } = await supabase.from("events").select("id").eq("slug", slug).maybeSingle();
    if (clash) return fail("That link is taken. Try another.");
  }

  const cover = str(formData.get("cover_url"), 500);
  if (cover && !isOurPhoto(cover)) return fail("Upload the cover photo again.");
  let gallery: string[] = [];
  try {
    const g = JSON.parse(str(formData.get("gallery"), 8000) || "[]");
    gallery = Array.isArray(g) ? g.filter((u): u is string => typeof u === "string" && isOurPhoto(u)).slice(0, 12) : [];
  } catch {
    gallery = [];
  }

  const memory = str(formData.get("memory_photo_url"), 500);
  if (memory && !isOurPhoto(memory)) return fail("Upload the memorable photo again.");
  const json = (k: string, max: number) => {
    try {
      return JSON.parse(str(formData.get(k), max) || "null");
    } catch {
      return null;
    }
  };
  const socials = cleanSocials(json("socials", 4000));
  const cleaned = cleanGames(json("games", 20000), isOurPhoto);
  // Burial pages offer the photo puzzle only.
  const games = type === "Burial" ? { ...cleaned, memory: false, quiz: [] } : cleaned;

  const colors = list(formData.get("colors"), { name: 30, hex: 7 }, 6).filter((c) => c.name && /^#[0-9a-f]{6}$/i.test(c.hex));
  const contacts = list(formData.get("contacts"), { name: 80, role: 80, phone: 30 }, 6).filter((c) => c.name || c.phone);
  if (contacts.some((c) => !c.name || !/^[+\d][\d\s-]{6,}$/.test(c.phone))) return fail("Each contact person needs a name and a phone number.");

  const allowed = sectionsByType[type] ?? [];
  const on = new Set(formData.getAll("sections").map(String));

  const { error } = await supabase
    .from("events")
    .update({
      slug,
      title,
      subtitle: str(formData.get("subtitle"), 80) || null,
      host_name: str(formData.get("host_name"), 120) || null,
      event_date: date,
      start_time: time || null,
      venue: str(formData.get("venue"), 160) || null,
      city: str(formData.get("city"), 80) || null,
      address: str(formData.get("address"), 200) || null,
      intro: str(formData.get("intro"), 2000) || null,
      cover_url: cover || null,
      gallery,
      story: list(formData.get("story"), { mark: 40, title: 120, text: 600 }, 12).filter((s) => s.title || s.text),
      people: list(formData.get("people"), { group: 60, name: 120, role: 80 }, 60).filter((p) => p.name),
      programme: list(formData.get("programme"), { time: 30, item: 200 }, 30).filter((p) => p.item),
      dress_note: str(formData.get("dress_note"), 500) || null,
      colors,
      contacts,
      has_sides: formData.get("has_sides") === "on",
      memory_photo_url: memory || null,
      memory_caption: str(formData.get("memory_caption"), 200) || null,
      socials,
      games,
      confetti: confettiTypes.includes(type) ? formData.get("confetti") === "on" : true,
      sections_off: allowed.filter((s) => !on.has(s)),
      updated_at: new Date().toISOString(),
    })
    .eq("id", id);
  if (error) {
    console.error("update event page failed", error);
    if (error.code === "23505") return fail("That link is taken. Try another.");
    return fail("We couldn’t save your changes. Please try again.");
  }

  revalidatePath(`/e/${slug}`);
  if (slug !== current.slug) revalidatePath(`/e/${current.slug}`);
  revalidatePath(`/dashboard/events/${id}`);
  return { status: "saved", slug, at: Date.now() };
}
