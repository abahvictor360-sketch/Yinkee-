import Link from "next/link";
import { Suspense } from "react";
import { Loading, PageTitle, Panel, Stats, Table, Tag } from "@/components/dashboard/ui";
import { requireAdmin } from "@/lib/auth";
import { getServerSupabase } from "@/lib/supabase/server";
import { setUserRole, updateQuoteStatus } from "@/app/actions/admin";
import { reviewVendor } from "@/app/actions/vendors";
import { adminSetEventPayment } from "@/app/actions/event-payment";
import { eventFee, getPricing } from "@/lib/settings";
import { planIds, vendorPlans, type PlanId } from "@/lib/vendors";
import { formatDateShort, formatDateTime, formatNaira } from "@/lib/format";

export default function AdminPage() {
  return (
    <Suspense fallback={<Loading />}>
      <Admin />
    </Suspense>
  );
}

type Quote = { id: string; created_at: string; name: string; phone: string; event_type: string; event_date: string | null; guests: number | null; city: string | null; services: string[]; status: string };
type EventRow = { id: string; title: string; type: string; event_date: string; city: string | null; listing: string; payment_status: string; payment_ref: string | null; payment_note: string | null; amount_due: number | null; profiles: { full_name: string | null; email: string | null } | null };
type VendorRow = { id: string; slug: string; business_name: string; category: string; city: string; phone: string; requested_plan: PlanId; plan: PlanId | null; status: string; admin_note: string | null; created_at: string };
type User = { id: string; email: string | null; full_name: string | null; phone: string | null; role: string; created_at: string };

const count = async (q: PromiseLike<{ count: number | null }>) => (await q).count ?? 0;

async function Admin() {
  const me = await requireAdmin();
  const supabase = await getServerSupabase();
  if (!supabase) return null;

  const [events, users, rsvps, newQuotes, confirmed, quotesRes, eventsRes, usersRes, vendorsRes] = await Promise.all([
    count(supabase.from("events").select("*", { count: "exact", head: true })),
    count(supabase.from("profiles").select("*", { count: "exact", head: true })),
    count(supabase.from("rsvps").select("*", { count: "exact", head: true })),
    count(supabase.from("quote_requests").select("*", { count: "exact", head: true }).eq("status", "new")),
    supabase.from("contributions").select("amount").eq("status", "confirmed"),
    supabase.from("quote_requests").select("id, created_at, name, phone, event_type, event_date, guests, city, services, status").order("created_at", { ascending: false }).limit(50),
    supabase.from("events").select("id, title, type, event_date, city, listing, payment_status, payment_ref, payment_note, amount_due, profiles(full_name, email)").order("event_date", { ascending: true }).limit(100),
    supabase.from("profiles").select("id, email, full_name, phone, role, created_at").order("created_at", { ascending: false }).limit(200),
    supabase.from("vendors").select("id, slug, business_name, category, city, phone, requested_plan, plan, status, admin_note, created_at").order("created_at", { ascending: false }).limit(200),
  ]);
  const vendors = (vendorsRes.data ?? []) as VendorRow[];
  const { vendorPlanPrices: vendorPrices, planningFees } = await getPricing();
  const pendingVendors = vendors.filter((v) => v.status === "pending").length;
  const received = (confirmed.data ?? []).reduce((n, x) => n + Number(x.amount), 0);
  const quotes = (quotesRes.data ?? []) as Quote[];
  const payOrder: Record<string, number> = { pending: 0, unpaid: 1, paid: 2, waived: 3 };
  const allEvents = ((eventsRes.data ?? []) as unknown as EventRow[]).sort((a, b) => (payOrder[a.payment_status] ?? 9) - (payOrder[b.payment_status] ?? 9));
  const pendingPayments = allEvents.filter((e) => e.payment_status === "pending").length;
  const feesIn = allEvents.filter((e) => e.payment_status === "paid").reduce((n, e) => n + Number(e.amount_due ?? eventFee(e.type, planningFees)), 0);
  const allUsers = (usersRes.data ?? []) as User[];

  return (
    <>
      <PageTitle kicker="Admin" title="YIN overview" />
      <nav aria-label="Admin sections" className="mt-6 flex flex-wrap gap-2">
        {[["#quotes", "Quote requests"], ["#vendors", `Vendors${pendingVendors ? ` (${pendingVendors} waiting)` : ""}`], ["#events", `Events${pendingPayments ? ` (${pendingPayments} to confirm)` : ""}`], ["#users", "Users"]].map(([href, label]) => (
          <a key={href} href={href} className="inline-flex min-h-11 items-center rounded-full border border-plum-900/25 px-4 text-sm text-plum-900 hover:border-plum-900">
            {label}
          </a>
        ))}
      </nav>

      <Stats
        items={[
          { v: newQuotes, l: "New quote requests" },
          { v: events, l: `Events · ${formatNaira(feesIn)} in fees` },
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

      <Panel title="Vendors" id="vendors">
        <Table head={["Registered", "Business", "Phone", "Asked for", "Status, plan and note"]} empty="No vendors yet.">
          {vendors.map((v) => (
            <tr key={v.id} className="align-top">
              <td className="px-5 py-3.5 whitespace-nowrap text-ink/70">{formatDateShort(v.created_at)}</td>
              <td className="px-5 py-3.5">
                {v.status === "approved" ? (
                  <Link href={`/vendors/${v.slug}`} target="_blank" className="font-medium text-plum-900 underline-offset-4 hover:underline">{v.business_name}</Link>
                ) : (
                  <span className="font-medium">{v.business_name}</span>
                )}
                <span className="block text-xs text-ink/65">{v.category} · {v.city}</span>
              </td>
              <td className="px-5 py-3.5 whitespace-nowrap">
                <a href={`tel:${v.phone.replace(/\s/g, "")}`} className="text-gold-700 underline-offset-4 hover:underline">{v.phone}</a>
              </td>
              <td className="px-5 py-3.5 whitespace-nowrap">
                {vendorPlans[v.requested_plan].name}
                <span className="block text-xs text-ink/65">{formatNaira(vendorPrices[v.requested_plan])}</span>
              </td>
              <td className="px-5 py-3.5">
                <form action={reviewVendor} className="flex flex-wrap items-center gap-2">
                  <input type="hidden" name="id" value={v.id} />
                  <label className="sr-only" htmlFor={`vs-${v.id}`}>Status for {v.business_name}</label>
                  <select id={`vs-${v.id}`} name="status" defaultValue={v.status} className="field min-h-11 w-auto py-2">
                    {[["pending", "Waiting"], ["approved", "Live"], ["paused", "Paused"], ["rejected", "Rejected"]].map(([val, l]) => (
                      <option key={val} value={val}>{l}</option>
                    ))}
                  </select>
                  <label className="sr-only" htmlFor={`vp-${v.id}`}>Paid plan for {v.business_name}</label>
                  <select id={`vp-${v.id}`} name="plan" defaultValue={v.plan ?? v.requested_plan} className="field min-h-11 w-auto py-2">
                    {planIds.map((id) => (
                      <option key={id} value={id}>{vendorPlans[id].name}</option>
                    ))}
                  </select>
                  <label className="sr-only" htmlFor={`vn-${v.id}`}>Note to {v.business_name}</label>
                  <input id={`vn-${v.id}`} name="note" defaultValue={v.admin_note ?? ""} placeholder="Note to vendor (optional)" className="field min-h-11 w-56 py-2" maxLength={500} />
                  <button type="submit" className="btn-plum min-h-11 px-4 py-2">Save</button>
                </form>
              </td>
            </tr>
          ))}
        </Table>
      </Panel>

      <Panel title="Events" id="events">
        <Table head={["Event", "Date", "Host", "Fee", "Payment"]} empty="No events yet.">
          {allEvents.map((e) => (
            <tr key={e.id}>
              <td className="px-5 py-3.5 font-medium">
                <Link href={`/dashboard/events/${e.id}`} className="text-plum-900 underline-offset-4 hover:underline">{e.title}</Link>
                <span className="block text-xs font-normal text-ink/60">{e.type}{e.city ? ` · ${e.city}` : ""} · {e.listing}</span>
              </td>
              <td className="px-5 py-3.5 whitespace-nowrap">{formatDateShort(e.event_date)}</td>
              <td className="px-5 py-3.5 text-ink/75">{e.profiles?.full_name ?? e.profiles?.email ?? "—"}</td>
              <td className="px-5 py-3.5 whitespace-nowrap">
                {formatNaira(Number(e.amount_due ?? eventFee(e.type, planningFees)))}
                {e.payment_ref && <span className="block max-w-48 truncate text-xs text-ink/60" title={e.payment_ref}>Ref: {e.payment_ref}</span>}
              </td>
              <td className="px-5 py-3.5">
                <form action={adminSetEventPayment} className="flex flex-wrap items-center gap-2">
                  <input type="hidden" name="id" value={e.id} />
                  <select name="status" defaultValue={e.payment_status} aria-label={`Payment for ${e.title}`} className="field min-h-11 w-auto py-2">
                    <option value="unpaid">Not paid</option>
                    <option value="pending">To confirm</option>
                    <option value="paid">Paid (live)</option>
                    <option value="waived">Free (live)</option>
                  </select>
                  <input name="note" defaultValue={e.payment_note ?? ""} maxLength={500} placeholder="Note" aria-label="Note" className="field min-h-11 w-36 py-2" />
                  <button type="submit" className="btn-plum min-h-11 px-4 py-2">Save</button>
                </form>
              </td>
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
