import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import { getServerSupabase, getSupabase } from "./supabase/server";
import { eventTypes, type EventType } from "./event-options";
import { samplePages, type EventPage, type WallItem } from "./event-page";
import { cleanGames, cleanSocials, type WishItem } from "./page-extras";

const text = (v: unknown, max = 500) => (typeof v === "string" ? v.trim().slice(0, max) : "");

/** Keep only well-formed rows of a jsonb list, with the given string fields. */
function rows<K extends string>(v: unknown, keys: readonly K[]): Record<K, string>[] {
  if (!Array.isArray(v)) return [];
  return v
    .filter((r): r is Record<string, unknown> => !!r && typeof r === "object")
    .map((r) => Object.fromEntries(keys.map((k) => [k, text(r[k])])) as Record<K, string>);
}

const validSlug = (slug: string) => /^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug) && slug.length <= 80;

/** The public page for a slug: a live event from Supabase, else one of the samples. */
export async function loadEventPage(slug: string): Promise<EventPage | null> {
  if (!validSlug(slug)) return null;
  return (await fromDb(slug, getSupabase())) ?? samplePages.find((p) => p.slug === slug) ?? null;
}

/**
 * Like loadEventPage, but a host (or an admin) also sees an event that is not live yet.
 * Reads cookies only when the public lookup finds nothing, so live pages stay cheap.
 */
export async function loadEventPageForViewer(slug: string): Promise<EventPage | null> {
  if (!validSlug(slug)) return null;
  const live = await fromDb(slug, getSupabase());
  if (live) return live;
  return (await fromDb(slug, await getServerSupabase())) ?? samplePages.find((p) => p.slug === slug) ?? null;
}

async function fromDb(slug: string, supabase: SupabaseClient | null): Promise<EventPage | null> {
  if (supabase) {
    const { data: e, error } = await supabase
      .from("events")
      .select(
        "id, payment_status, slug, type, title, subtitle, host_name, event_date, start_time, venue, city, address, intro, cover_url, gallery, story, people, programme, dress_note, colors, contacts, has_sides, sections_off, wall_mode, memory_photo_url, memory_caption, socials, games, confetti, celebrations, allow_anonymous, event_accounts(bank, account_name, account_number, position), profiles(full_name)",
      )
      .eq("slug", slug)
      .maybeSingle();
    if (error) console.error("load event failed", error);
    if (e) {
      const [{ data: totals }, { data: wall }, { data: wishes }] = await Promise.all([
        supabase.rpc("event_totals", { p_slug: slug }).maybeSingle<{ raised: number; givers: number }>(),
        supabase.rpc("event_wall", { p_slug: slug }),
        supabase.rpc("event_wishes", { p_slug: slug }),
      ]);
      const https = (u: unknown) => (typeof u === "string" && u.startsWith("https://") ? u : "");
      const accounts = ((e.event_accounts ?? []) as { bank: string; account_name: string; account_number: string; position: number }[])
        .sort((a, b) => a.position - b.position)
        .map((a) => ({ bank: a.bank, name: a.account_name, number: a.account_number }));
      const hostProfile = e.profiles as unknown as { full_name: string | null } | null;
      const type = (eventTypes as readonly string[]).includes(e.type) ? (e.type as EventType) : "Other";
      return {
        slug: e.slug,
        type,
        title: e.title,
        subtitle: e.subtitle ?? "",
        host: e.host_name || hostProfile?.full_name || e.title,
        date: e.event_date,
        time: e.start_time ? String(e.start_time).slice(0, 5) : "",
        venue: e.venue ?? "",
        city: e.city ?? "",
        address: e.address ?? "",
        intro: e.intro ?? "",
        cover: e.cover_url || null,
        gallery: ((e.gallery ?? []) as string[]).filter((u) => typeof u === "string" && u.startsWith("https://")),
        story: rows(e.story, ["mark", "title", "text"] as const).filter((s) => s.title || s.text),
        people: rows(e.people, ["group", "name", "role"] as const).filter((p) => p.name),
        programme: rows(e.programme, ["time", "item"] as const).filter((p) => p.item),
        dressNote: e.dress_note ?? "",
        colors: rows(e.colors, ["name", "hex"] as const).filter((c) => /^#[0-9a-f]{6}$/i.test(c.hex)),
        contacts: rows(e.contacts, ["name", "role", "phone"] as const).filter((c) => c.name && c.phone),
        accounts,
        hasSides: !!e.has_sides,
        sectionsOff: (e.sections_off ?? []) as string[],
        wallMode: e.wall_mode,
        allowAnonymous: e.allow_anonymous,
        raised: Number(totals?.raised ?? 0),
        givers: Number(totals?.givers ?? 0),
        wall: ((wall ?? []) as { who: string | null; amount: number | null; message: string | null; status: string; created_at: string }[]).map(
          (w): WallItem => ({ who: w.who ?? "Anonymous", amount: w.amount === null ? null : Number(w.amount), message: w.message, status: w.status, at: w.created_at }),
        ),
        sample: false,
        memoryPhoto: https(e.memory_photo_url) || null,
        memoryCaption: e.memory_caption ?? "",
        socials: cleanSocials(e.socials),
        games: cleanGames(e.games, (u) => !!https(u)),
        confetti: e.confetti !== false,
        celebrations: Number(e.celebrations ?? 0),
        wishes: ((wishes ?? []) as { who: string | null; anonymous: boolean; message: string; created_at: string }[]).map(
          (w): WishItem => ({ who: w.who, anonymous: w.anonymous, message: w.message, at: w.created_at }),
        ),
        draft: e.payment_status === "paid" || e.payment_status === "waived" ? undefined : { eventId: e.id, status: e.payment_status },
      };
    }
  }
  return null;
}
