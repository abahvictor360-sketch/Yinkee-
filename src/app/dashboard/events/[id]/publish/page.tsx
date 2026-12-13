import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ArrowLeft, CheckCircle2, Clock, CreditCard, Eye, Landmark } from "lucide-react";
import { WhatsAppIcon } from "@/components/icons";
import { CopyNumber } from "@/components/event/copy-number";
import { Loading, PageTitle } from "@/components/dashboard/ui";
import { requireProfile } from "@/lib/auth";
import { getServerSupabase } from "@/lib/supabase/server";
import { eventAccess } from "@/lib/event-access";
import { eventFee, getPaymentAccount, getPricing } from "@/lib/settings";
import { paystackConfigured } from "@/lib/paystack";
import { flutterwaveConfigured } from "@/lib/flutterwave";
import { payWithFlutterwave, payWithPaystack } from "@/app/actions/event-payment";
import { formatNaira } from "@/lib/format";
import { site } from "@/lib/site";
import { TransferForm } from "./transfer-form";

export default function PublishPage({ params, searchParams }: PageProps<"/dashboard/events/[id]/publish">) {
  return (
    <Suspense fallback={<Loading />}>
      <Publish params={params} searchParams={searchParams} />
    </Suspense>
  );
}

async function Publish({ params, searchParams }: Pick<PageProps<"/dashboard/events/[id]/publish">, "params" | "searchParams">) {
  const { id } = await params;
  const sp = await searchParams;
  await requireProfile(`/dashboard/events/${id}/publish`);
  const supabase = await getServerSupabase();
  if (!supabase || !/^[0-9a-f-]{36}$/.test(id)) notFound();
  const { data: ev } = await supabase.from("events").select("id, host_id, slug, type, title, payment_status, payment_ref").eq("id", id).maybeSingle();
  if (!ev || !(await eventAccess(supabase, ev.id)).isOwner) notFound();

  const [{ planningFees }, account] = await Promise.all([getPricing(), getPaymentAccount()]);
  const fee = eventFee(ev.type as string, planningFees);
  const live = ev.payment_status === "paid" || ev.payment_status === "waived";
  const waText = `Hello YIN, I want to publish my event page "${ev.title}" (/e/${ev.slug}). The fee is ${formatNaira(fee)}.`;

  return (
    <div className="max-w-3xl">
      <Link href={`/dashboard/events/${id}`} className="mb-6 inline-flex min-h-11 items-center gap-2 text-sm text-ink/70 hover:text-plum-900">
        <ArrowLeft className="h-4 w-4" /> {ev.title}
      </Link>
      <PageTitle kicker="Publish" title={live ? "Your page is live" : "Make your page live"} />

      {live ? (
        <div className="mt-6 rounded-2xl bg-plum-900 px-5 py-4 text-cream-50" role="status">
          <p className="flex items-center gap-2 font-medium"><CheckCircle2 className="h-5 w-5 text-gold-300" /> Paid. Everyone with the link can see your page.</p>
          <Link href={`/e/${ev.slug}`} target="_blank" className="btn-gold mt-4">View page</Link>
        </div>
      ) : (
        <>
          <p className="mt-3 text-ink/75">
            Your page is saved, and only you can see it for now. Pay the {ev.type === "Child naming" ? "naming ceremony" : ev.type.toLowerCase()} fee once to make it live for your guests. No subscription.
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-between gap-4 rounded-[1.75rem] bg-white p-6 shadow-sm ring-1 ring-plum-900/5">
            <div>
              <p className="text-sm text-ink/65">One-time fee for this event</p>
              <p className="heading-display text-5xl text-plum-900">{formatNaira(fee)}</p>
            </div>
            <Link href={`/e/${ev.slug}`} target="_blank" className="inline-flex min-h-11 items-center gap-2 rounded-full border border-plum-900/25 px-5 text-sm font-medium text-plum-900 hover:border-plum-900">
              <Eye className="h-4 w-4" /> Preview my page
            </Link>
          </div>

          {ev.payment_status === "pending" && (
            <p className="mt-4 flex items-start gap-2 rounded-2xl bg-gold-100 px-5 py-4 text-sm text-plum-900" role="status">
              <Clock className="mt-0.5 h-4 w-4 shrink-0" /> We’re confirming your payment{ev.payment_ref ? ` (${ev.payment_ref})` : ""}. Your page goes live as soon as we do.
            </p>
          )}
          {(sp.error === "paystack" || sp.error === "flutterwave") && <p role="alert" className="mt-4 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-800">We couldn’t start the online payment. Please try again or pay by transfer.</p>}
          {sp.error === "cancelled" && <p role="status" className="mt-4 rounded-xl bg-cream-50 px-4 py-3 text-sm text-plum-900 ring-1 ring-plum-900/10">The payment was cancelled. You weren’t charged. Try again whenever you’re ready.</p>}
          {sp.error === "amount" && <p role="alert" className="mt-4 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-800">The amount paid was less than the fee. Message us on WhatsApp and we’ll sort it out.</p>}

          {(paystackConfigured || flutterwaveConfigured) && (
            <section className="mt-6 rounded-[1.75rem] bg-white p-6 shadow-sm ring-1 ring-plum-900/5">
              <h2 className="heading-display flex items-center gap-2 text-2xl text-plum-900"><CreditCard className="h-5 w-5 text-gold-600" /> Pay online</h2>
              <p className="mt-1 text-sm text-ink/70">Card, bank transfer or USSD. Your page goes live as soon as the payment goes through.</p>
              <div className="mt-4 flex flex-wrap gap-3">
                {paystackConfigured && (
                  <form action={payWithPaystack}>
                    <input type="hidden" name="event_id" value={ev.id} />
                    <button type="submit" className="btn-gold">Pay {formatNaira(fee)} with Paystack</button>
                  </form>
                )}
                {flutterwaveConfigured && (
                  <form action={payWithFlutterwave}>
                    <input type="hidden" name="event_id" value={ev.id} />
                    <button type="submit" className={paystackConfigured ? "btn-plum" : "btn-gold"}>Pay {formatNaira(fee)} with Flutterwave</button>
                  </form>
                )}
              </div>
            </section>
          )}

          <section className="mt-6 rounded-[1.75rem] bg-white p-6 shadow-sm ring-1 ring-plum-900/5">
            <h2 className="heading-display flex items-center gap-2 text-2xl text-plum-900"><Landmark className="h-5 w-5 text-gold-600" /> Pay by bank transfer</h2>
            {account ? (
              <div className="mt-4 rounded-2xl bg-cream-50 p-4 ring-1 ring-plum-900/10">
                <p className="text-sm text-ink/65">{account.bank}</p>
                <p className="mt-1 flex flex-wrap items-center gap-3 font-mono text-2xl text-plum-900">{account.number} <CopyNumber value={account.number} /></p>
                <p className="mt-1 text-sm text-ink/75">{account.name}</p>
              </div>
            ) : (
              <p className="mt-2 text-sm text-ink/70">Message us on WhatsApp and we’ll send you our account details.</p>
            )}
            <a href={`${site.whatsapp}?text=${encodeURIComponent(waText)}`} target="_blank" rel="noopener noreferrer" className="mt-4 inline-flex min-h-11 items-center gap-2 text-sm font-medium text-gold-700 hover:underline">
              <WhatsAppIcon className="h-4 w-4" /> Message YIN on WhatsApp
            </a>
            <div className="mt-5 border-t border-plum-900/10 pt-5">
              <p className="mb-3 text-sm text-ink/75">After you transfer {formatNaira(fee)}, tell us here:</p>
              <TransferForm eventId={ev.id} />
            </div>
          </section>
        </>
      )}
    </div>
  );
}
