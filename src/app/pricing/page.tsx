import type { Metadata } from "next";
import Link from "next/link";
import { Cake, Church, Flower2, Heart, Baby } from "lucide-react";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { formatNaira } from "@/lib/format";

export const metadata: Metadata = {
  title: "Pricing",
  description: "YIN planning fees for birthdays, dates, weddings, naming ceremonies and burials.",
};

const planning = [
  { name: "Birthday", fee: 3000, Icon: Cake },
  { name: "Date", fee: 15000, Icon: Heart },
  { name: "Wedding", fee: 25000, Icon: Church },
  { name: "Naming ceremony", fee: 10000, Icon: Baby },
  { name: "Burial", fee: 30000, Icon: Flower2 },
];

export default function PricingPage() {
  return (
    <>
      <SiteHeader />
      <main className="bg-cream-100">
        <section className="bg-gradient-to-b from-plum-950 to-plum-900 px-5 pt-32 pb-20 text-center sm:pt-40">
          <p className="eyebrow justify-center text-gold-300">Pricing</p>
          <h1 className="heading-display mx-auto mt-5 max-w-3xl text-5xl text-gold-300 italic sm:text-6xl">Planning fees</h1>
          <p className="mx-auto mt-4 max-w-xl text-cream-50/80">What it costs to have YIN plan your event.</p>
        </section>

        <section aria-labelledby="planning-fees" className="mx-auto max-w-6xl px-5 py-16 sm:px-8">
          <h2 id="planning-fees" className="sr-only">Planning fees by event</h2>
          <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {planning.map(({ name, fee, Icon }) => (
              <li key={name} className="flex flex-col rounded-3xl bg-white p-7 shadow-sm ring-1 ring-plum-900/5">
                <span className="grid h-12 w-12 place-items-center rounded-2xl bg-plum-900 text-gold-300" aria-hidden="true">
                  <Icon className="h-6 w-6" />
                </span>
                <h3 className="mt-5 font-display text-2xl font-semibold text-plum-900">{name}</h3>
                <p className="mt-1 text-sm text-ink/65">Planning fee</p>
                <p className="heading-display mt-4 text-4xl text-plum-900">{formatNaira(fee)}</p>
                <Link href="/#book" className="btn-plum mt-6 self-start">
                  Book planning
                </Link>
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
