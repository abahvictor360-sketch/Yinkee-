import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import { cleanLines, totals } from "./budget";

export type SummaryEvent = {
  id: string;
  title: string;
  type: string;
  date: string;
  time: string | null;
  venue: string | null;
  city: string | null;
  slug: string;
  live: boolean;
  role: "Owner" | "Editor";
  celebrations: number;
  programme: { time: string; item: string }[];
  rsvps: { name: string; reply: string; party: number; code: string | null; side: string | null; note: string | null; at: string }[];
  gifts: { from: string; amount: number; status: string; message: string | null; at: string }[];
  wishes: { from: string; message: string; hidden: boolean; at: string }[];
};

export type SummaryProfile = {
  name: string;
  email: string;
  events: SummaryEvent[];
  dates: { title: string; partner: string | null; date: string | null; chosen: boolean; picks: { category: string; label: string }[] }[];
  budgets: { title: string; type: string | null; guests: number; estimated: number; expected: number; paid: number }[];
};

const list = <T,>(v: unknown) => (Array.isArray(v) ? (v as T[]) : []);

/** Everything about the given events that the signed-in user is allowed to read (RLS decides). */
export async function loadSummaryEvents(supabase: SupabaseClient, ids: string[], userId: string): Promise<SummaryEvent[]> {
  if (!ids.length) return [];
  const { data: events } = await supabase
    .from("events")
    .select("id, host_id, title, type, event_date, start_time, venue, city, slug, payment_status, celebrations, programme")
    .in("id", ids)
    .order("event_date");
  const out: SummaryEvent[] = [];
  for (const e of events ?? []) {
    const [r, c, w] = await Promise.all([
      supabase.from("rsvps").select("full_name, attending, party_size, access_code, guest_of, note, created_at").eq("event_id", e.id).order("created_at"),
      supabase.from("contributions").select("display_name, anonymous, amount, status, message, created_at").eq("event_id", e.id).order("created_at"),
      supabase.from("wishes").select("name, anonymous, message, hidden, created_at").eq("event_id", e.id).order("created_at"),
    ]);
    out.push({
      id: e.id,
      title: e.title,
      type: e.type,
      date: e.event_date,
      time: e.start_time ? String(e.start_time).slice(0, 5) : null,
      venue: e.venue,
      city: e.city,
      slug: e.slug,
      live: e.payment_status === "paid" || e.payment_status === "waived",
      role: e.host_id === userId ? "Owner" : "Editor",
      celebrations: Number(e.celebrations ?? 0),
      programme: list<{ time?: string; item?: string }>(e.programme).filter((p) => p.item).map((p) => ({ time: String(p.time ?? ""), item: String(p.item) })),
      rsvps: (r.data ?? []).map((x) => ({ name: x.full_name, reply: x.attending, party: x.party_size, code: x.access_code, side: x.guest_of, note: x.note, at: x.created_at })),
      gifts: (c.data ?? []).map((x) => ({ from: x.anonymous ? "Anonymous" : x.display_name || "Guest", amount: Number(x.amount), status: x.status, message: x.message, at: x.created_at })),
      wishes: (w.data ?? []).map((x) => ({ from: x.anonymous ? "Anonymous" : x.name || "Guest", message: x.message, hidden: x.hidden, at: x.created_at })),
    });
  }
  return out;
}

/** Ids of events the user owns or edits. */
export async function myEventIds(supabase: SupabaseClient, userId: string, email: string) {
  const [own, shared] = await Promise.all([
    supabase.from("events").select("id").eq("host_id", userId),
    supabase.from("event_editors").select("event_id").eq("email", email.toLowerCase()),
  ]);
  const ids = [...(own.data ?? []).map((x) => x.id as string), ...(shared.data ?? []).map((x) => x.event_id as string)];
  return [...new Set(ids)].filter((x) => /^[0-9a-f-]{36}$/.test(x));
}

export async function loadProfileSummary(supabase: SupabaseClient, profile: { id: string; email: string; full_name: string | null }): Promise<SummaryProfile> {
  const ids = await myEventIds(supabase, profile.id, profile.email);
  const [events, plans, budgets] = await Promise.all([
    loadSummaryEvents(supabase, ids, profile.id),
    supabase.from("date_plans").select("id, title, partner_name, proposed_date, choices, chosen_at, date_options(id, category, label)").eq("owner_id", profile.id).order("created_at"),
    supabase.from("budgets").select("title, event_type, guests, lines").eq("owner_id", profile.id).order("created_at"),
  ]);
  return {
    name: profile.full_name || profile.email,
    email: profile.email,
    events,
    dates: (plans.data ?? []).map((p) => {
      const options = list<{ id: string; category: string; label: string }>(p.date_options);
      const picked = new Set(Object.values((p.choices ?? {}) as Record<string, string[]>).flat());
      return {
        title: p.title,
        partner: p.partner_name,
        date: p.proposed_date,
        chosen: !!p.chosen_at,
        picks: options.filter((o) => picked.has(o.id)).map((o) => ({ category: o.category, label: o.label })),
      };
    }),
    budgets: (budgets.data ?? []).map((b) => {
      const t = totals(cleanLines(b.lines), b.guests ?? 0);
      return { title: b.title, type: b.event_type, guests: b.guests ?? 0, estimated: t.estimated, expected: t.expected, paid: t.paid };
    }),
  };
}
