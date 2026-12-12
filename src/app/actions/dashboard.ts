"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getServerSupabase } from "@/lib/supabase/server";
import { requireProfile } from "@/lib/auth";
import { isValidSlug, slugify } from "@/lib/format";
import { samplePages } from "@/lib/event-page";
import { eventTypes, listingOptions, sectionsByType, wallOptions, type EventType } from "@/lib/event-options";

export type CreateState = { status: "idle" } | { status: "error"; message: string; attempt: number };

const str = (v: FormDataEntryValue | null, max = 200) => (typeof v === "string" ? v.trim().slice(0, max) : "");
// Sample pages keep their links.
const reserved = new Set(samplePages.map((p) => p.slug));

export async function createEvent(prev: CreateState, formData: FormData): Promise<CreateState> {
  const attempt = (prev.status === "error" ? prev.attempt : 0) + 1;
  const fail = (message: string): CreateState => ({ status: "error", message, attempt });

  const profile = await requireProfile("/dashboard/new");
  const supabase = await getServerSupabase();
  if (!supabase) return fail("The database is not connected yet.");

  const type = str(formData.get("type"), 20) as EventType;
  if (!eventTypes.includes(type)) return fail("Choose what you are planning.");
  const title = str(formData.get("title"), 120);
  if (title.length < 2) return fail("Enter a name for your event.");
  const date = str(formData.get("date"), 10);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return fail("Choose the date.");
  const time = str(formData.get("time"), 5);
  if (time && !/^\d{2}:\d{2}$/.test(time)) return fail("Choose a valid start time.");
  const venue = str(formData.get("venue"), 160);
  const city = str(formData.get("city"), 80);
  const intro = str(formData.get("intro"), 2000);

  const allowed = sectionsByType[type];
  const on = new Set(formData.getAll("sections").map(String));
  const sectionsOff = allowed.filter((s) => !on.has(s));

  const listing = str(formData.get("listing"), 20);
  if (!listingOptions.some((o) => o.v === listing)) return fail("Choose who can see your page.");
  const wall = str(formData.get("wall"), 30);
  if (!(wallOptions as readonly string[]).includes(wall)) return fail("Choose how the contribution wall looks.");
  const allowAnonymous = str(formData.get("anon"), 20) !== "Not allowed";

  const accounts: { position: number; bank: string; account_name: string; account_number: string }[] = [];
  for (const n of [1, 2]) {
    const bank = str(formData.get(`bank${n}`), 80);
    const name = str(formData.get(`name${n}`), 120);
    const num = str(formData.get(`num${n}`), 20).replace(/\s/g, "");
    if (!bank && !name && !num) continue;
    if (!bank || name.length < 2 || !/^\d{10}$/.test(num)) {
      return fail(`Check account ${n}: bank, account name and a 10-digit account number are all needed.`);
    }
    accounts.push({ position: n, bank, account_name: name, account_number: num });
  }

  const hostName = str(formData.get("host_name"), 120);
  const wanted = str(formData.get("slug"), 60).toLowerCase();
  if (wanted && !isValidSlug(wanted)) return fail("Your link can use lowercase letters, numbers and hyphens, 3 to 60 characters.");
  if (wanted && reserved.has(wanted)) return fail("That link is taken. Try another.");

  // Unique, readable link: the one the host chose, else couple-names, couple-names-2, -3…
  if (wanted) {
    const { data: clash } = await supabase.from("events").select("id").eq("slug", wanted).maybeSingle();
    if (clash) return fail("That link is taken. Try another.");
  }
  const base = wanted || slugify(title);
  const { data: taken } = await supabase.from("events").select("slug").like("slug", `${base}%`);
  const used = new Set((taken ?? []).map((r) => r.slug as string));
  for (const r of reserved) used.add(r);
  let slug = base;
  for (let i = 2; used.has(slug); i++) slug = `${base}-${i}`;

  const insert = (link: string) =>
    supabase
    .from("events")
    .insert({
      host_id: profile.id,
      slug: link,
      type,
      title,
      host_name: hostName || profile.full_name || null,
      has_sides: type === "Wedding",
      event_date: date,
      start_time: time || null,
      venue: venue || null,
      city: city || null,
      intro: intro || null,
      sections_off: sectionsOff,
      listing,
      wall_mode: wall,
      allow_anonymous: allowAnonymous,
    })
    .select("id")
      .single();
  let { data: event, error } = await insert(slug);
  // Another host's unpublished draft may hold an automatic link we can't see; try a short suffix.
  for (let i = 0; !wanted && error?.code === "23505" && i < 3; i++) {
    ({ data: event, error } = await insert(`${slug}-${Math.random().toString(36).slice(2, 6)}`));
  }
  if (error || !event) {
    console.error("create event failed", error);
    if (error?.code === "23505") return fail("That link is taken. Try another.");
    return fail("We couldn’t save your event. Please try again.");
  }

  if (accounts.length) {
    const { error: accErr } = await supabase
      .from("event_accounts")
      .insert(accounts.map((a) => ({ ...a, event_id: event.id })));
    if (accErr) console.error("save accounts failed", accErr);
  }

  revalidatePath("/dashboard");
  redirect(`/dashboard/events/${event.id}/publish`);
}

export async function confirmContribution(formData: FormData) {
  await requireProfile();
  const supabase = await getServerSupabase();
  const id = str(formData.get("id"), 40);
  const eventId = str(formData.get("event_id"), 40);
  if (!supabase || !id) return;
  // RLS limits this to the event's host and admins.
  const { error } = await supabase
    .from("contributions")
    .update({ status: "confirmed", confirmed_at: new Date().toISOString() })
    .eq("id", id)
    .eq("status", "pending");
  if (error) console.error("confirm contribution failed", error);
  revalidatePath(`/dashboard/events/${eventId}`);
}
