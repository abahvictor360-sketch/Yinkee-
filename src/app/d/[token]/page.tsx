import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { CalendarDays } from "lucide-react";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { ChooseForm } from "@/components/date/choose-form";
import { PlanSummary } from "@/components/date/plan-summary";
import { getCurrentProfile } from "@/lib/auth";
import { getServerSupabase } from "@/lib/supabase/server";
import { formatDateShort } from "@/lib/format";
import { isToken, type DatePlanView } from "@/lib/date-plan";

export const metadata: Metadata = { title: "Let’s plan our date", robots: { index: false } };

export default function DateLinkPage({ params }: PageProps<"/d/[token]">) {
  return (
    <>
      <SiteHeader />
      <main className="min-h-dvh bg-cream-100">
        <Suspense fallback={<div className="min-h-dvh bg-gradient-to-b from-plum-950 to-plum-900" />}>
          <DateLink params={params} />
        </Suspense>
      </main>
      <SiteFooter />
    </>
  );
}

async function DateLink({ params }: Pick<PageProps<"/d/[token]">, "params">) {
  const { token } = await params;
  if (!isToken(token)) notFound();
  const supabase = await getServerSupabase();
  if (!supabase) notFound();
  const [{ data }, profile] = await Promise.all([supabase.rpc("get_date_plan", { p_token: token }), getCurrentProfile()]);
  if (!data) notFound();
  const plan = data as DatePlanView;
  const greeting = plan.partner_name ? `${plan.partner_name}, let’s plan our date` : "Let’s plan our date";

  return (
    <>
      <section className="bg-gradient-to-b from-plum-950 to-plum-900 px-5 pt-32 pb-16 text-center text-cream-50 sm:pt-36">
        <p className="eyebrow justify-center text-gold-300">From {plan.from_name}</p>
        <h1 className="heading-display mx-auto mt-5 max-w-3xl text-5xl text-gold-300 italic sm:text-6xl">{plan.title}</h1>
        <p className="mt-4 text-lg text-cream-50/85">{greeting}</p>
        {plan.proposed_date && (
          <p className="mt-3 inline-flex items-center gap-2 text-cream-50/80">
            <CalendarDays className="h-4 w-4 text-gold-400" /> {formatDateShort(plan.proposed_date)}
          </p>
        )}
        {plan.message && <p className="mx-auto mt-6 max-w-xl text-cream-50/85 italic">“{plan.message}”</p>}
      </section>

      <div className="mx-auto max-w-3xl px-5 py-12 sm:px-8">
        {plan.is_owner ? (
          <>
            <p className="mb-6 rounded-2xl bg-gold-100 px-5 py-4 text-sm text-plum-900">
              This is your date plan. Send this link to {plan.partner_name ?? "your partner"} so they can choose.{" "}
              <Link href="/dashboard/dates" prefetch={false} className="font-medium underline">
                Back to my date plans
              </Link>
            </p>
            <PlanSummary plan={plan} />
          </>
        ) : plan.options.length === 0 ? (
          <p className="text-center text-ink/70">There’s nothing to choose from yet.</p>
        ) : (
          <>
            {!profile && (
              <p className="mb-6 rounded-2xl bg-white px-5 py-4 text-sm text-ink/75 shadow-sm ring-1 ring-plum-900/5">
                Want these choices saved to your profile?{" "}
                <Link href={`/login?next=${encodeURIComponent(`/d/${token}`)}`} prefetch={false} className="font-medium text-gold-700 underline">
                  Sign in first
                </Link>
                . You can also choose without signing in.
              </p>
            )}
            <ChooseForm
              token={token}
              options={plan.options}
              fromName={plan.from_name}
              initial={{ choices: plan.choices, name: plan.chosen_by ?? profile?.full_name ?? "", note: plan.partner_note ?? "" }}
            />
          </>
        )}
      </div>
    </>
  );
}
