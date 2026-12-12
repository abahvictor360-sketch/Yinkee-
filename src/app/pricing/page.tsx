import type { Metadata } from "next";
import Link from "next/link";
import { Cake, Church, Flower2, Heart, Baby, Sparkles } from "lucide-react";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { formatNaira } from "@/lib/format";
import { getPricing } from "@/lib/settings";

export const metadata: Metadata = {
  title: "Pricing",
  description: "YIN fees for birthdays, dates, weddings, naming ceremonies, burials and other events. Create your page free, pay once per event to go live.",
};

const planning = [
  { name: "Birthday", Icon: Cake },
  { name: "Date", Icon: Heart },
  { name: "Wedding", Icon: Church },
  { name: "Naming ceremony", Icon: Baby },
  { name: "Burial", Icon: Flower2 },
  { name: "Other", label: "Other events", Icon: Sparkles },
] as const;

export default async function PricingPage() {
  const { planningFees } = await getPricing();
  return (
    <>
      <SiteHeader />
      <main className="bg-cream-100">
        <section className="bg-gradient-to-b from-plum-950 to-plum-900 px-5 pt-32 pb-20 text-center sm:pt-40">
          <p className="eyebrow justify-center text-gold-300">Pricing</p>
          <h1 className="heading-display mx-auto mt-5 max-w-3xl text-5xl text-gold-300 italic sm:text-6xl">Planning fees</h1>
          <p className="mx-auto mt-4 max-w-xl text-cream-50/80">What it costs to have YIN plan your event. You pay once for each event. No subscription.</p>
          <p className="mx-auto mt-3 max-w-xl text-cream-50/80">Creating your event page is free. Fill in everything, preview it, and pay only when you’re ready for guests to see it.</p>
        </section>

        <section aria-labelledby="planning-fees" className="mx-auto max-w-6xl px-5 py-16 sm:px-8">
          <h2 id="planning-fees" className="sr-only">Planning fees by event</h2>
          <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {planning.map(({ name, Icon, ...rest }) => (
              <li key={name} className="flex flex-col rounded-3xl bg-white p-7 shadow-sm ring-1 ring-plum-900/5">
                <span className="grid h-12 w-12 place-items-center rounded-2xl bg-plum-900 text-gold-300" aria-hidden="true">
                  <Icon className="h-6 w-6" />
                </span>
                <h3 className="mt-5 font-display text-2xl font-semibold text-plum-900">{"label" in rest ? rest.label : name}</h3>
                <p className="mt-1 text-sm text-ink/65">Planning fee</p>
                <p className="mt-4 flex items-baseline gap-2">
                  <span className="heading-display text-4xl text-plum-900">{formatNaira(planningFees[name])}</span>
                  <span className="text-sm text-ink/65">per event</span>
                </p>
                <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2">
                  <Link href="/dashboard/new" className="btn-plum">Create event</Link>
                  <Link href="/#book" className="inline-flex min-h-11 items-center text-sm font-medium text-gold-700 hover:underline">Book planning</Link>
                </div>
              </li>
            ))}
          </ul>
          <p className="mt-12 text-center text-ink/75">
            Are you a vendor?{" "}
            <Link href="/vendors/pricing" className="font-medium text-gold-700 underline">See vendor plans</Link>
          </p>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
