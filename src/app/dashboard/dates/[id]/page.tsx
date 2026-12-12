import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ArrowLeft, CalendarDays, CheckCircle2, ExternalLink, Trash2 } from "lucide-react";
import { Loading, PageTitle } from "@/components/dashboard/ui";
import { CopyLink, ShareWhatsApp } from "@/components/dashboard/copy-link";
import { PlanSummary } from "@/components/date/plan-summary";
import { requireProfile } from "@/lib/auth";
import { getServerSupabase } from "@/lib/supabase/server";
import { deleteDatePlan } from "@/app/actions/date-plans";
import { formatDateShort } from "@/lib/format";
import type { DatePlanView } from "@/lib/date-plan";

export default function DatePlanPage({ params, searchParams }: PageProps<"/dashboard/dates/[id]">) {
  return (
    <Suspense fallback={<Loading />}>
      <DatePlan params={params} searchParams={searchParams} />
    </Suspense>
  );
}

async function DatePlan({ params, searchParams }: Pick<PageProps<"/dashboard/dates/[id]">, "params" | "searchParams">) {
  const { id } = await params;
  const sp = await searchParams;
  await requireProfile(`/dashboard/dates/${id}`);
  const supabase = await getServerSupabase();
  if (!supabase || !/^[0-9a-f-]{36}$/.test(id)) notFound();

  // RLS returns the row only to its owner, the partner who chose, or an admin.
  const { data: row } = await supabase.from("date_plans").select("token").eq("id", id).maybeSingle();
  if (!row) notFound();
  const { data } = await supabase.rpc("get_date_plan", { p_token: row.token });
  if (!data) notFound();
  const plan = data as DatePlanView;
  const path = `/d/${row.token}`;

  return (
    <div className="max-w-4xl">
      <Link href="/dashboard/dates" className="mb-6 inline-flex min-h-11 items-center gap-2 text-sm text-ink/70 hover:text-plum-900">
        <ArrowLeft className="h-4 w-4" /> Date plans
      </Link>

      {sp.created === "1" && (
        <div className="mb-6 rounded-2xl bg-plum-900 px-5 py-4 text-cream-50" role="status">
          <p className="flex items-center gap-2 font-medium">
            <CheckCircle2 className="h-5 w-5 text-gold-300" /> Your date plan is ready
          </p>
          <p className="mt-1 text-sm text-cream-50/80">Send the link to {plan.partner_name ?? "your partner"}. Their picks will show on this page.</p>
        </div>
      )}

      <PageTitle kicker={plan.is_owner ? (plan.partner_name ? `For ${plan.partner_name}` : "Plan a date") : `From ${plan.from_name}`} title={plan.title}>
        {plan.is_owner ? (
          <div className="flex flex-wrap gap-2">
            <CopyLink path={path} />
            <ShareWhatsApp path={path} title={`Let’s plan our date: ${plan.title}`} />
          </div>
        ) : (
          <Link href={path} className="btn-plum">
            <ExternalLink className="h-4 w-4" /> Change my choices
          </Link>
        )}
      </PageTitle>

      {(plan.proposed_date || plan.message) && (
        <div className="mt-6 space-y-2 text-ink/75">
          {plan.proposed_date && (
            <p className="inline-flex items-center gap-2">
              <CalendarDays className="h-4 w-4 text-gold-600" /> {formatDateShort(plan.proposed_date)}
            </p>
          )}
          {plan.message && <p className="max-w-2xl italic">“{plan.message}”</p>}
        </div>
      )}

      <div className="mt-8">
        <PlanSummary plan={plan} />
      </div>

      {plan.is_owner && (
        <form action={deleteDatePlan} className="mt-10 border-t border-plum-900/10 pt-6">
          <input type="hidden" name="id" value={id} />
          <button type="submit" className="inline-flex min-h-11 items-center gap-2 text-sm text-red-800 hover:underline">
            <Trash2 className="h-4 w-4" /> Delete this date plan
          </button>
        </form>
      )}
    </div>
  );
}
