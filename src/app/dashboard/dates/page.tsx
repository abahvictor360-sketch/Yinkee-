import Link from "next/link";
import { Suspense } from "react";
import { CalendarDays, Heart, Plus } from "lucide-react";
import { Loading, PageTitle, Tag } from "@/components/dashboard/ui";
import { requireProfile } from "@/lib/auth";
import { getServerSupabase } from "@/lib/supabase/server";
import { formatDateShort } from "@/lib/format";
import { pickCount, type DateChoices } from "@/lib/date-plan";

export default function DatesPage() {
  return (
    <Suspense fallback={<Loading />}>
      <Dates />
    </Suspense>
  );
}

type Row = {
  id: string;
  owner_id: string;
  title: string;
  partner_name: string | null;
  proposed_date: string | null;
  choices: DateChoices;
  chosen_by: string | null;
  chosen_at: string | null;
};

async function Dates() {
  const profile = await requireProfile("/dashboard/dates");
  const supabase = await getServerSupabase();
  const { data } = supabase
    ? await supabase
        .from("date_plans")
        .select("id, owner_id, title, partner_name, proposed_date, choices, chosen_by, chosen_at")
        .or(`owner_id.eq.${profile.id},partner_id.eq.${profile.id}`)
        .order("created_at", { ascending: false })
    : { data: [] };
  const rows = (data ?? []) as Row[];
  const mine = rows.filter((r) => r.owner_id === profile.id);
  const shared = rows.filter((r) => r.owner_id !== profile.id);

  return (
    <>
      <PageTitle kicker="Plan a date" title="Date plans">
        <Link href="/dashboard/dates/new" className="btn-gold">
          <Plus className="h-4 w-4" /> Plan a date
        </Link>
      </PageTitle>
      <p className="mt-3 max-w-2xl text-ink/70">
        Create a date plan with options, send the link, and your partner picks the country, city, hotel, restaurant and places. Their picks show here.
      </p>

      <h2 className="heading-display mt-10 text-3xl text-plum-900">Dates I planned</h2>
      {mine.length === 0 ? (
        <div className="mt-4 rounded-[2rem] bg-white p-10 text-center shadow-sm ring-1 ring-plum-900/5">
          <Heart className="mx-auto h-8 w-8 text-gold-600" aria-hidden="true" />
          <p className="mx-auto mt-3 max-w-md text-ink/70">You haven’t planned a date yet.</p>
          <Link href="/dashboard/dates/new" className="btn-plum mt-6">
            <Plus className="h-4 w-4" /> Plan a date
          </Link>
        </div>
      ) : (
        <PlanList rows={mine} who={(r) => (r.partner_name ? `For ${r.partner_name}` : null)} />
      )}

      <h2 className="heading-display mt-12 text-3xl text-plum-900">Dates I chose for</h2>
      {shared.length === 0 ? (
        <p className="mt-4 rounded-2xl bg-white px-5 py-6 text-sm text-ink/70 shadow-sm ring-1 ring-plum-900/5">
          When your partner sends you a date link and you make your choices while signed in, it is saved here.
        </p>
      ) : (
        <PlanList rows={shared} who={() => null} />
      )}
    </>
  );
}

function PlanList({ rows, who }: { rows: Row[]; who: (r: Row) => string | null }) {
  return (
    <ul className="mt-4 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
      {rows.map((r) => {
        const n = pickCount(r.choices);
        return (
          <li key={r.id}>
            <Link
              href={`/dashboard/dates/${r.id}`}
              className="block h-full rounded-3xl bg-white p-6 shadow-sm ring-1 ring-plum-900/5 transition hover:-translate-y-0.5 hover:shadow-lg"
            >
              <div className="flex items-start justify-between gap-3">
                <h3 className="font-display text-2xl font-semibold text-plum-900">{r.title}</h3>
                {r.chosen_at ? <Tag tone="accent">Chosen</Tag> : <Tag tone="outline">Waiting</Tag>}
              </div>
              <p className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm text-ink/70">
                {who(r) && <span>{who(r)}</span>}
                {r.proposed_date && (
                  <span className="inline-flex items-center gap-1.5">
                    <CalendarDays className="h-4 w-4 text-gold-600" />
                    {formatDateShort(r.proposed_date)}
                  </span>
                )}
              </p>
              {r.chosen_at && (
                <p className="mt-4 border-t border-plum-900/10 pt-3 text-sm text-ink/75">
                  {r.chosen_by ?? "Your partner"} picked {n} {n === 1 ? "option" : "options"}
                </p>
              )}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
