import Link from "next/link";
import { Suspense } from "react";
import { Calculator, Plus, Trash2 } from "lucide-react";
import { Loading, PageTitle } from "@/components/dashboard/ui";
import { requireProfile } from "@/lib/auth";
import { getServerSupabase } from "@/lib/supabase/server";
import { deleteBudget } from "@/app/actions/budgets";
import { cleanLines, totals } from "@/lib/budget";
import { formatDateShort, formatNaira } from "@/lib/format";

export default function BudgetsPage() {
  return (
    <Suspense fallback={<Loading />}>
      <Budgets />
    </Suspense>
  );
}

async function Budgets() {
  const profile = await requireProfile("/dashboard/budgets");
  const supabase = await getServerSupabase();
  const { data } = supabase
    ? await supabase.from("budgets").select("id, title, event_type, guests, lines, updated_at").eq("owner_id", profile.id).order("updated_at", { ascending: false })
    : { data: [] };
  const rows = data ?? [];

  return (
    <>
      <PageTitle kicker="Plan & budget" title="My budgets">
        <Link href="/plan" className="btn-gold">
          <Plus className="h-4 w-4" /> New budget
        </Link>
      </PageTitle>
      {rows.length === 0 ? (
        <div className="mt-10 rounded-[2rem] bg-white p-10 text-center shadow-sm ring-1 ring-plum-900/5">
          <Calculator className="mx-auto h-8 w-8 text-gold-600" aria-hidden="true" />
          <p className="mx-auto mt-3 max-w-md text-ink/70">You haven’t saved a budget yet.</p>
          <Link href="/plan" className="btn-plum mt-6">Plan a budget</Link>
        </div>
      ) : (
        <ul className="mt-10 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {rows.map((b) => {
            const t = totals(cleanLines(b.lines), b.guests as number);
            return (
              <li key={b.id as string} className="flex flex-col rounded-3xl bg-white p-6 shadow-sm ring-1 ring-plum-900/5">
                <p className="text-xs font-medium tracking-[0.18em] text-gold-700 uppercase">{b.event_type as string} · {b.guests as number} guests</p>
                <h2 className="mt-2 font-display text-2xl font-semibold text-plum-900">{b.title as string}</h2>
                <dl className="mt-4 grid grid-cols-2 gap-2 border-t border-plum-900/10 pt-4">
                  <div><dt className="text-xs text-ink/65">Estimated</dt><dd className="font-semibold text-plum-900">{formatNaira(t.estimated)}</dd></div>
                  <div><dt className="text-xs text-ink/65">Actual so far</dt><dd className="font-semibold text-plum-900">{formatNaira(t.actual)}</dd></div>
                </dl>
                <p className="mt-3 text-xs text-ink/60">Updated {formatDateShort(b.updated_at as string)}</p>
                <div className="mt-5 flex items-center justify-between gap-3">
                  <Link href={`/plan?budget=${b.id}`} className="btn-plum min-h-11 py-2">Open</Link>
                  <form action={deleteBudget}>
                    <input type="hidden" name="id" value={b.id as string} />
                    <button type="submit" className="inline-flex min-h-11 items-center gap-1.5 text-sm text-red-800 hover:underline">
                      <Trash2 className="h-4 w-4" /> Delete
                    </button>
                  </form>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}
