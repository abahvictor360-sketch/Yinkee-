import Link from "next/link";
import { Suspense } from "react";
import { Loading, PageTitle, Panel, Stats, Table, Tag } from "@/components/dashboard/ui";
import { requireAdmin } from "@/lib/auth";
import { getServerSupabase } from "@/lib/supabase/server";
import { setUserRole, updateQuoteStatus } from "@/app/actions/admin";
import { formatDateShort, formatDateTime, formatNaira } from "@/lib/format";

export default function AdminPage() {
  return (
    <Suspense fallback={<Loading />}>
      <Admin />
    </Suspense>
  );
}

type Quote = { id: string; created_at: string; name: string; phone: string; event_type: string; event_date: string | null; guests: number | null; city: string | null; services: string[]; status: string };
type EventRow = { id: string; title: string; type: string; event_date: string; city: string | null; listing: string; profiles: { full_name: string | null; email: string | null } | null };
type User = { id: string; email: string | null; full_name: string | null; phone: string | null; role: string; created_at: string };

const count = async (q: PromiseLike<{ count: number | null }>) => (await q).count ?? 0;

async function Admin() {
  const me = await requireAdmin();
  const supabase = await getServerSupabase();
  if (!supabase) return null;

  const [events, users, rsvps, newQuotes, confirmed, quotesRes, eventsRes, usersRes] = await Promise.all([
    count(supabase.from("events").select("*", { count: "exact", head: true })),
    count(supabase.from("profiles").select("*", { count: "exact", head: true })),
    count(supabase.from("rsvps").select("*", { count: "exact", head: true })),
    count(supabase.from("quote_requests").select("*", { count: "exact", head: true }).eq("status", "new")),
    supabase.from("contributions").select("amount").eq("status", "confirmed"),
    supabase.from("quote_requests").select("id, created_at, name, phone, event_type, event_date, guests, city, services, status").order("created_at", { ascending: false }).limit(50),
    supabase.from("events").select("id, title, type, event_date, city, listing, profiles(full_name, email)").order("event_date", { ascending: true }).limit(100),
    supabase.from("profiles").select("id, email, full_name, phone, role, created_at").order("created_at", { ascending: false }).limit(200),
  ]);
  const received = (confirmed.data ?? []).reduce((n, x) => n + Number(x.amount), 0);
  const quotes = (quotesRes.data ?? []) as Quote[];
  const allEvents = (eventsRes.data ?? []) as unknown as EventRow[];
  const allUsers = (usersRes.data ?? []) as User[];

  return (
    <>
      <PageTitle kicker="Admin" title="YIN overview" />
      <nav aria-label="Admin sections" className="mt-6 flex flex-wrap gap-2">
        {[["#quotes", "Quote requests"], ["#events", "Events"], ["#users", "Users"]].map(([href, label]) => (
          <a key={href} href={href} className="inline-flex min-h-11 items-center rounded-full border border-plum-900/25 px-4 text-sm text-plum-900 hover:border-plum-900">
            {label}
          </a>
        ))}
      </nav>

      <Stats
        items={[
          { v: newQuotes, l: "New quote requests" },
          { v: events, l: "Events" },
          { v: users, l: "Users" },
          { v: formatNaira(received), l: `Confirmed contributions · ${rsvps} RSVPs` },
        ]}
      />

      <Panel title="Quote requests" id="quotes">
        <Table head={["Received", "Name", "Phone", "Event", "Date", "Guests", "City", "Services", "Status"]} empty="No quote requests yet.">
          {quotes.map((q) => (
            <tr key={q.id} className="align-top">
              <td className="px-5 py-3.5 whitespace-nowrap text-ink/70">{formatDateTime(q.created_at)}</td>
              <td className="px-5 py-3.5 font-medium whitespace-nowrap">{q.name}</td>
              <td className="px-5 py-3.5 whitespace-nowrap">
                <a href={`tel:${q.phone.replace(/\s/g, "")}`} className="text-gold-700 underline-offset-4 hover:underline">{q.phone}</a>
              </td>
              <td className="px-5 py-3.5">{q.event_type}</td>
              <td className="px-5 py-3.5 whitespace-nowrap">{q.event_date ? formatDateShort(q.event_date) : "—"}</td>
              <td className="px-5 py-3.5">{q.guests ?? "—"}</td>
              <td className="px-5 py-3.5">{q.city ?? "—"}</td>
              <td className="px-5 py-3.5 text-ink/75">{q.services.join(", ")}</td>
              <td className="px-5 py-3.5">
                <form action={updateQuoteStatus} className="flex gap-2">
                  <input type="hidden" name="id" value={q.id} />
                  <label className="sr-only" htmlFor={`status-${q.id}`}>Status for {q.name}</label>
                  <select id={`status-${q.id}`} name="status" defaultValue={q.status} className="field min-h-11 w-auto py-2">
                    {["new", "contacted", "booked", "closed"].map((s) => (
                      <option key={s} value={s}>{s[0].toUpperCase() + s.slice(1)}</option>
                    ))}
                  </select>
                  <button type="submit" className="btn-plum min-h-11 px-4 py-2">Save</button>
                </form>
              </td>
            </tr>
          ))}
        </Table>
      </Panel>

      <Panel title="Events" id="events">
        <Table head={["Event", "Type", "Date", "City", "Host", "Listing"]} empty="No events yet.">
          {allEvents.map((e) => (
            <tr key={e.id}>
              <td className="px-5 py-3.5 font-medium">
                <Link href={`/dashboard/events/${e.id}`} className="text-plum-900 underline-offset-4 hover:underline">{e.title}</Link>
              </td>
              <td className="px-5 py-3.5">{e.type}</td>
              <td className="px-5 py-3.5 whitespace-nowrap">{formatDateShort(e.event_date)}</td>
              <td className="px-5 py-3.5">{e.city ?? "—"}</td>
              <td className="px-5 py-3.5 text-ink/75">{e.profiles?.full_name ?? e.profiles?.email ?? "—"}</td>
              <td className="px-5 py-3.5"><Tag tone={e.listing === "Public" ? "accent" : "outline"}>{e.listing}</Tag></td>
            </tr>
          ))}
        </Table>
      </Panel>

      <Panel title="Users" id="users">
        <Table head={["Name", "Email", "Phone", "Joined", "Role", ""]} empty="No users yet.">
          {allUsers.map((u) => (
            <tr key={u.id}>
              <td className="px-5 py-3.5 font-medium whitespace-nowrap">{u.full_name ?? "—"}</td>
              <td className="px-5 py-3.5">{u.email ?? "—"}</td>
              <td className="px-5 py-3.5 whitespace-nowrap">{u.phone ?? "—"}</td>
              <td className="px-5 py-3.5 whitespace-nowrap text-ink/70">{formatDateShort(u.created_at)}</td>
              <td className="px-5 py-3.5"><Tag tone={u.role === "admin" ? "accent" : "neutral"}>{u.role === "admin" ? "Admin" : "Host"}</Tag></td>
              <td className="px-5 py-3.5 text-right">
                {u.id === me.id ? (
                  <span className="text-xs text-ink/60">You</span>
                ) : (
                  <form action={setUserRole}>
                    <input type="hidden" name="id" value={u.id} />
                    <input type="hidden" name="role" value={u.role === "admin" ? "host" : "admin"} />
                    <button type="submit" className="btn-plum min-h-11 px-4 py-2 whitespace-nowrap">
                      {u.role === "admin" ? "Remove admin" : "Make admin"}
                    </button>
                  </form>
                )}
              </td>
            </tr>
          ))}
        </Table>
      </Panel>
    </>
  );
}
