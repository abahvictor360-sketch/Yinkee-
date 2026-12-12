import type { Metadata } from "next";
import { Suspense } from "react";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { BudgetPlanner } from "@/components/budget/planner";
import { getCurrentProfile } from "@/lib/auth";
import { getServerSupabase } from "@/lib/supabase/server";
import { budgetEventTypes, getBudgetItems } from "@/lib/settings";
import { cleanLines } from "@/lib/budget";

export const metadata: Metadata = {
  title: "Plan & budget",
  description: "Everything you need for your event, with estimated prices: DJs, food, decor, cake, MC and more.",
};

export default function PlanPage({ searchParams }: PageProps<"/plan">) {
  return (
    <>
      <SiteHeader />
      <main className="min-h-dvh bg-cream-100">
        <section className="bg-gradient-to-b from-plum-950 to-plum-900 px-5 pt-32 pb-16 text-center print:hidden sm:pt-40">
          <p className="eyebrow justify-center text-gold-300">Plan & budget</p>
          <h1 className="heading-display mx-auto mt-5 max-w-3xl text-5xl text-gold-300 italic sm:text-6xl">Plan your budget</h1>
          <p className="mx-auto mt-4 max-w-xl text-cream-50/80">
            Everything you need for your event, from the DJ to the food and decor, with an estimated price for each. Add the actual price as quotes come in.
          </p>
        </section>
        <div className="mx-auto max-w-7xl px-5 py-12 sm:px-8 print:p-0">
          <Suspense fallback={<div className="h-96 animate-pulse rounded-[1.75rem] bg-plum-900/5" />}>
            <Planner searchParams={searchParams} />
          </Suspense>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}

async function Planner({ searchParams }: Pick<PageProps<"/plan">, "searchParams">) {
  const sp = await searchParams;
  const [catalogue, profile] = await Promise.all([getBudgetItems(), getCurrentProfile()]);
  let saved = null;
  const id = typeof sp.budget === "string" ? sp.budget : "";
  if (profile && /^[0-9a-f-]{36}$/.test(id)) {
    const supabase = await getServerSupabase();
    const { data } = supabase ? await supabase.from("budgets").select("id, title, event_type, guests, lines, owner_id").eq("id", id).maybeSingle() : { data: null };
    if (data && data.owner_id === profile.id) {
      saved = { id: data.id as string, title: data.title as string, event_type: data.event_type as string, guests: data.guests as number, lines: cleanLines(data.lines) };
    }
  }
  return <BudgetPlanner key={saved?.id ?? "new"} catalogue={catalogue} eventTypes={budgetEventTypes} signedIn={Boolean(profile)} saved={saved} />;
}
