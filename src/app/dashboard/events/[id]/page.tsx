import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ArrowLeft, BellRing, FileDown, MessageCircleHeart, QrCode, CheckCircle2, Clock, ExternalLink, Lock, Palette } from "lucide-react";
import { Loading, PageTitle, Panel, Stats, Table, Tag } from "@/components/dashboard/ui";
import { CopyLink, ShareWhatsApp } from "@/components/dashboard/copy-link";
import { requireProfile } from "@/lib/auth";
import { getServerSupabase } from "@/lib/supabase/server";
import { eventAccess } from "@/lib/event-access";
import { EditorsPanel } from "./editors-panel";
import { confirmContribution } from "@/app/actions/dashboard";
import { formatDateShort, formatNaira } from "@/lib/format";
import { DaysToGo } from "./days-to-go";
import { eventFee, getPricing } from "@/lib/settings";
import { SuggestedVendors } from "@/components/vendors/suggested-vendors";

export default function EventDashboardPage({ params, searchParams }: PageProps<"/dashboard/events/[id]">) {
  return (
    <Suspense fallback={<Loading />}>
      <EventDashboard params={params} searchParams={searchParams} />
    </Suspense>
  );
}

type Contribution = { id: string; display_name: string | null; anonymous: boolean; amount: number; message: string | null; status: string; created_at: string };
type Rsvp = { id: string; full_name: string; party_size: number; attending: string; access_code: string | null; note: string | null; guest_of: string | null };

async function EventDashboard({ params, searchParams }: Pick<PageProps<"/dashboard/events/[id]">, "params" | "searchParams">) {
  const { id } = await params;
  const sp = await searchParams;
  await requireProfile(`/dashboard/events/${id}`);
  const supabase = await getServerSupabase();
  if (!supabase || !/^[0-9a-f-]{36}$/.test(id)) notFound();

  const { data: ev } = await supabase
    .from("events")
    .select("id, host_id, slug, type, title, event_date, city, venue, payment_status, celebrations, event_accounts(bank, account_name, account_number, position)")
    .eq("id", id)
    .maybeSingle();
  // Admins can read every event, so check ownership here as well as in RLS on the child tables.
  if (!ev) notFound();
  const access = await eventAccess(supabase, ev.id);
  if (!access.canManage) notFound();

  const [{ data: contribs }, { data: rsvps }, { planningFees }] = await Promise.all([
    supabase.from("contributions").select("id, display_name, anonymous, amount, message, status, created_at").eq("event_id", id).order("created_at", { ascending: false }),
    supabase.from("rsvps").select("id, full_name, party_size, attending, access_code, note, guest_of").eq("event_id", id).order("created_at", { ascending: false }),
    getPricing(),
  ]);
  const live = ev.payment_status === "paid" || ev.payment_status === "waived";
  const fee = eventFee(ev.type as string, planningFees);
  const c = (contribs ?? []) as Contribution[];
  const r = (rsvps ?? []) as Rsvp[];

  const raised = c.filter((x) => x.status === "confirmed").reduce((n, x) => n + Number(x.amount), 0);
  const pendingSum = c.filter((x) => x.status === "pending").reduce((n, x) => n + Number(x.amount), 0);
  const attending = r.filter((x) => x.attending === "Yes").reduce((n, x) => n + x.party_size, 0);
  const path = `/e/${ev.slug}`;

  return (
    <>
      <Link href="/dashboard" className="mb-6 inline-flex min-h-11 items-center gap-2 text-sm text-ink/70 hover:text-plum-900">
        <ArrowLeft className="h-4 w-4" /> My events
      </Link>

      {sp.paid === "1" && live && (
        <div className="mb-6 rounded-2xl bg-plum-900 px-5 py-4 text-cream-50" role="status">
          <p className="flex items-center gap-2 font-medium">
            <CheckCircle2 className="h-5 w-5 text-gold-300" /> Payment received. {ev.title} is live
          </p>
          <p className="mt-1 text-sm text-cream-50/80">Share this one link with everyone. They can read the page, RSVP and send contributions without installing anything.</p>
        </div>
      )}
      {sp.created === "1" && live && (
        <div className="mb-6 rounded-2xl bg-plum-900 px-5 py-4 text-cream-50" role="status">
          <p className="flex items-center gap-2 font-medium">
            <CheckCircle2 className="h-5 w-5 text-gold-300" /> {ev.title} is live
          </p>
          <p className="mt-1 text-sm text-cream-50/80">Share this one link with everyone. They can read the page, RSVP and send contributions without installing anything.</p>
        </div>
      )}
      {!live && (
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-gold-100 px-5 py-4 text-plum-900" role="status">
          <div>
            <p className="flex items-center gap-2 font-medium">
              {ev.payment_status === "pending" ? <Clock className="h-5 w-5 text-gold-700" /> : <Lock className="h-5 w-5 text-gold-700" />}
              {sp.created === "1" ? `${ev.title} is saved. ` : ""}
              {ev.payment_status === "pending" ? "We’re confirming your payment" : "Your page is not live yet"}
            </p>
            <p className="mt-1 text-sm text-ink/75">
              {ev.payment_status === "pending"
                ? "Your page goes live as soon as we confirm it. Until then, only you can see it."
                : access.isOwner
                  ? `Only you can see it. Keep editing for free, then pay ${formatNaira(fee)} once to share it with your guests.`
                  : `Only the hosts can see it. The event owner pays ${formatNaira(fee)} once to share it with guests.`}
            </p>
          </div>
          {ev.payment_status !== "pending" && access.isOwner && (
            <Link href={`/dashboard/events/${ev.id}/publish`} className="btn-plum">Pay {formatNaira(fee)} to publish</Link>
          )}
        </div>
      )}

      <PageTitle kicker="Host dashboard" title={ev.title}>
        <div className="flex flex-wrap gap-2">
          {live && <CopyLink path={path} />}
          {live && <ShareWhatsApp path={path} title={ev.title} />}
          <Link href={`/dashboard/events/${ev.id}/edit`} className="inline-flex min-h-11 items-center gap-2 rounded-full border border-plum-900/25 px-5 text-sm font-medium text-plum-900 transition hover:border-plum-900">
            <Palette className="h-4 w-4" /> Customise page
          </Link>
          <Link href={`/dashboard/events/${ev.id}/reminders`} className="inline-flex min-h-11 items-center gap-2 rounded-full border border-plum-900/25 px-5 text-sm font-medium text-plum-900 transition hover:border-plum-900">
            <BellRing className="h-4 w-4" /> Reminders
          </Link>
          <Link href={`/dashboard/events/${ev.id}/wishes`} className="inline-flex min-h-11 items-center gap-2 rounded-full border border-plum-900/25 px-5 text-sm font-medium text-plum-900 transition hover:border-plum-900">
            <MessageCircleHeart className="h-4 w-4" /> {ev.type === "Burial" ? "Condolences" : "Wishes"}
          </Link>
          <a href={`/dashboard/events/${ev.id}/summary`} className="inline-flex min-h-11 items-center gap-2 rounded-full border border-plum-900/25 px-5 text-sm font-medium text-plum-900 transition hover:border-plum-900">
            <FileDown className="h-4 w-4" /> Summary PDF
          </a>
          <Link href={`/dashboard/events/${ev.id}/qr`} className="inline-flex min-h-11 items-center gap-2 rounded-full border border-plum-900/25 px-5 text-sm font-medium text-plum-900 transition hover:border-plum-900">
            <QrCode className="h-4 w-4" /> Programme QR
          </Link>
          <Link href={path} target="_blank" className="btn-gold min-h-11">
            {live ? "View page" : "Preview page"} <ExternalLink className="h-4 w-4" />
          </Link>
        </div>
      </PageTitle>
      <p className="mt-3 text-ink/70">
        {path} · {formatDateShort(ev.event_date)} · <DaysToGo date={ev.event_date} />
        {ev.type !== "Burial" && <> · Celebrated {Number(ev.celebrations ?? 0).toLocaleString("en-NG")} times</>}
      </p>

      <Stats
        items={[
          { v: formatNaira(raised), l: "Received" },
          { v: formatNaira(pendingSum), l: "Awaiting confirmation" },
          { v: attending, l: "Guests attending" },
          { v: r.length, l: "RSVPs" },
        ]}
      />

      <Panel title="Contributions">
        <Table head={["From", "Amount", "Message", "Status", ""]} empty="No contributions yet.">
          {c.map((x) => (
            <tr key={x.id}>
              <td className="px-5 py-3.5 whitespace-nowrap">{x.anonymous ? "Anonymous" : x.display_name}</td>
              <td className="px-5 py-3.5 font-semibold whitespace-nowrap">{formatNaira(Number(x.amount))}</td>
              <td className="px-5 py-3.5 text-ink/75 italic">{x.message}</td>
              <td className="px-5 py-3.5"><Tag tone={x.status === "confirmed" ? "accent" : "neutral"}>{x.status === "confirmed" ? "Confirmed" : "Pending"}</Tag></td>
              <td className="px-5 py-3.5 text-right">
                {x.status === "confirmed" ? (
                  <span className="text-sm text-ink/60">Received</span>
                ) : (
                  <form action={confirmContribution}>
                    <input type="hidden" name="id" value={x.id} />
                    <input type="hidden" name="event_id" value={ev.id} />
                    <button type="submit" className="btn-gold min-h-11 px-4 py-2 whitespace-nowrap">Confirm received</button>
                  </form>
                )}
              </td>
            </tr>
          ))}
        </Table>
      </Panel>

      <Panel title="Guest list">
        <Table head={["Name", "Party", "Reply", "Code", "Note"]} empty="No RSVPs yet.">
          {r.map((x) => (
            <tr key={x.id}>
              <td className="px-5 py-3.5 font-medium whitespace-nowrap">{x.full_name}</td>
              <td className="px-5 py-3.5">{x.party_size}</td>
              <td className="px-5 py-3.5"><Tag tone={x.attending === "Yes" ? "accent" : x.attending === "No" ? "outline" : "neutral"}>{x.attending}</Tag></td>
              <td className="px-5 py-3.5 font-mono text-xs">{x.access_code ?? "—"}</td>
              <td className="px-5 py-3.5 text-ink/75">{x.note ?? x.guest_of}</td>
            </tr>
          ))}
        </Table>
      </Panel>

      {ev.event_accounts && ev.event_accounts.length > 0 && (
        <Panel title="Where should contributions go?">
          <ul className="divide-y divide-plum-900/5">
            {[...ev.event_accounts].sort((a, b) => a.position - b.position).map((a) => (
              <li key={a.position} className="flex flex-wrap justify-between gap-2 px-5 py-4 text-sm">
                <span className="font-medium text-plum-900">{a.bank}</span>
                <span className="font-mono">{a.account_number}</span>
                <span className="text-ink/70">{a.account_name}</span>
              </li>
            ))}
          </ul>
        </Panel>
      )}

      <EditorsPanel eventId={ev.id} title={ev.title} isOwner={access.isOwner} />

      <SuggestedVendors city={ev.city} heading="Vendors for your event" />
    </>
  );
}
