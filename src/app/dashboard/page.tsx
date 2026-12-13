import Link from "next/link";
import { Suspense } from "react";
import { CalendarDays, FileDown, MapPin, Plus } from "lucide-react";
import { Loading, PageTitle } from "@/components/dashboard/ui";
import { requireProfile } from "@/lib/auth";
import { getServerSupabase } from "@/lib/supabase/server";
import { formatDateShort, formatNaira } from "@/lib/format";

export default function DashboardPage() {
  return (
    <Suspense fallback={<Loading />}>
      <MyEvents />
    </Suspense>
  );
}

type Row = {
  id: string;
  title: string;
  type: string;
  payment_status: string;
  host_id: string;
  event_date: string;
  city: string | null;
  rsvps: { attending: string; party_size: number }[];
  contributions: { amount: number; status: string }[];
};

async function MyEvents() {
  const profile = await requireProfile("/dashboard");
  const supabase = await getServerSupabase();
  // Events I own, plus events whose owner added me as an editor.
  const shared = supabase ? await supabase.from("event_editors").select("event_id").eq("email", profile.email.toLowerCase()) : { data: [] };
  const sharedIds = ((shared.data ?? []) as { event_id: string }[]).map((r) => r.event_id).filter((x) => /^[0-9a-f-]{36}$/.test(x));
  const { data } = supabase
    ? await supabase
        .from("events")
        .select("id, host_id, title, type, event_date, city, payment_status, rsvps(attending, party_size), contributions(amount, status)")
        .or(sharedIds.length ? `host_id.eq.${profile.id},id.in.(${sharedIds.join(",")})` : `host_id.eq.${profile.id}`)
        .order("event_date", { ascending: true })
    : { data: [] };
  const events = (data ?? []) as Row[];

  return (
    <>
      <PageTitle kicker="Host dashboard" title="My events">
        <div className="flex flex-wrap gap-2">
          <a href="/dashboard/summary" className="inline-flex min-h-11 items-center gap-2 rounded-full border border-plum-900/25 px-5 text-sm font-medium text-plum-900 transition hover:border-plum-900">
            <FileDown className="h-4 w-4" /> Download my summary (PDF)
          </a>
          <Link href="/dashboard/new" className="btn-gold">
            <Plus className="h-4 w-4" /> Create your event
          </Link>
        </div>
      </PageTitle>

      {events.length === 0 ? (
        <div className="mt-10 rounded-[2rem] bg-white p-10 text-center shadow-sm ring-1 ring-plum-900/5">
          <p className="heading-display text-3xl text-plum-900">Every guest. One page.</p>
          <p className="mx-auto mt-3 max-w-md text-ink/70">You haven’t created an event yet.</p>
          <Link href="/dashboard/new" className="btn-plum mt-6">
            <Plus className="h-4 w-4" /> Create your event page
          </Link>
        </div>
      ) : (
        <ul className="mt-10 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {events.map((e) => {
            const attending = e.rsvps.filter((r) => r.attending === "Yes").reduce((n, r) => n + r.party_size, 0);
            const received = e.contributions.filter((c) => c.status === "confirmed").reduce((n, c) => n + Number(c.amount), 0);
            const pending = e.contributions.filter((c) => c.status === "pending").length;
            return (
              <li key={e.id}>
                <Link
                  href={`/dashboard/events/${e.id}`}
                  className="block rounded-3xl bg-white p-6 shadow-sm ring-1 ring-plum-900/5 transition hover:-translate-y-0.5 hover:shadow-lg"
                >
                  <p className="flex items-center justify-between gap-3">
                    <span className="text-xs font-medium tracking-[0.18em] text-gold-700 uppercase">{e.type}</span>
                    {e.host_id !== profile.id && <span className="rounded-full bg-plum-900 px-3 py-1 text-xs font-medium text-cream-50">Shared with you</span>}
                    {e.payment_status === "unpaid" && <span className="rounded-full bg-gold-100 px-3 py-1 text-xs font-medium text-plum-900">Not live · pay to publish</span>}
                    {e.payment_status === "pending" && <span className="rounded-full bg-gold-100 px-3 py-1 text-xs font-medium text-plum-900">Confirming payment</span>}
                  </p>
                  <h2 className="mt-2 font-display text-2xl font-semibold text-plum-900">{e.title}</h2>
                  <p className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm text-ink/70">
                    <span className="inline-flex items-center gap-1.5"><CalendarDays className="h-4 w-4 text-gold-600" />{formatDateShort(e.event_date)}</span>
                    {e.city && <span className="inline-flex items-center gap-1.5"><MapPin className="h-4 w-4 text-gold-600" />{e.city}</span>}
                  </p>
                  <dl className="mt-5 grid grid-cols-3 gap-2 border-t border-plum-900/10 pt-4 text-center">
                    <div><dt className="text-xs text-ink/65">Received</dt><dd className="font-semibold text-plum-900">{formatNaira(received)}</dd></div>
                    <div><dt className="text-xs text-ink/65">Pending</dt><dd className="font-semibold text-plum-900">{pending}</dd></div>
                    <div><dt className="text-xs text-ink/65">Attending</dt><dd className="font-semibold text-plum-900">{attending}</dd></div>
                  </dl>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}
