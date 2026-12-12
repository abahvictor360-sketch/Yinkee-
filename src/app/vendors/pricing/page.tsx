import type { Metadata } from "next";
import Link from "next/link";
import { Check, Crown, Sparkles, Store } from "lucide-react";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { formatNaira } from "@/lib/format";
import { planIds, vendorPlans } from "@/lib/vendors";
import { getPricing } from "@/lib/settings";

export const metadata: Metadata = {
  title: "Vendor plans",
  description: "List your business on YIN. Vendor plans from ₦30,000 to ₦100,000.",
};

const icons = { starter: Store, featured: Sparkles, premium: Crown };

export default async function VendorPricingPage() {
  const { vendorPlanPrices } = await getPricing();
  return (
    <>
      <SiteHeader />
      <main className="bg-cream-100">
        <section className="bg-gradient-to-b from-plum-950 to-plum-900 px-5 pt-32 pb-20 text-center sm:pt-40">
          <p className="eyebrow justify-center text-gold-300">For vendors</p>
          <h1 className="heading-display mx-auto mt-5 max-w-3xl text-5xl text-gold-300 italic sm:text-6xl">Vendor plans</h1>
          <p className="mx-auto mt-4 max-w-xl text-cream-50/80">
            Cake makers, event planners, MCs, DJs, surprise planners and more: get in front of hosts while they plan. The higher your plan, the more people see you.
          </p>
        </section>

        <section aria-labelledby="plans" className="mx-auto max-w-6xl px-5 py-16 sm:px-8">
          <h2 id="plans" className="sr-only">Plans</h2>
          <ul className="grid gap-6 lg:grid-cols-3">
            {planIds.map((id) => {
              const p = vendorPlans[id];
              const Icon = icons[id];
              const top = id === "premium";
              return (
                <li key={id} className={`relative flex flex-col rounded-[2rem] p-8 shadow-sm ring-1 ${top ? "bg-plum-900 text-cream-50 ring-gold-500/60" : "bg-white ring-plum-900/5"}`}>
                  <span className={`grid h-12 w-12 place-items-center rounded-2xl ${top ? "bg-gold-300 text-plum-950" : "bg-plum-900 text-gold-300"}`} aria-hidden="true">
                    <Icon className="h-6 w-6" />
                  </span>
                  <h3 className={`mt-5 font-display text-3xl font-semibold ${top ? "text-gold-300" : "text-plum-900"}`}>{p.name}</h3>
                  <p className={`heading-display mt-3 text-5xl ${top ? "text-cream-50" : "text-plum-900"}`}>{formatNaira(vendorPlanPrices[id])}</p>
                  <ul className="mt-6 flex-1 space-y-3">
                    {p.perks.map((perk) => (
                      <li key={perk} className={`flex gap-3 text-sm ${top ? "text-cream-50/90" : "text-ink/80"}`}>
                        <Check className={`mt-0.5 h-4 w-4 shrink-0 ${top ? "text-gold-300" : "text-gold-600"}`} aria-hidden="true" />
                        {perk}
                      </li>
                    ))}
                  </ul>
                  <Link href={`/dashboard/vendor?plan=${id}`} prefetch={false} className={`${top ? "btn-gold" : "btn-plum"} mt-8`}>
                    Choose {p.name}
                  </Link>
                </li>
              );
            })}
          </ul>

          <div className="mx-auto mt-14 max-w-2xl rounded-[2rem] bg-white p-8 shadow-sm ring-1 ring-plum-900/5">
            <h2 className="heading-display text-3xl text-plum-900">How it works</h2>
            <ol className="mt-5 space-y-3 text-ink/80">
              <li><span className="font-semibold text-plum-900">1.</span> Create a free YIN account and fill in your business details, services, prices and photos.</li>
              <li><span className="font-semibold text-plum-900">2.</span> Choose a plan and message us on WhatsApp to pay.</li>
              <li><span className="font-semibold text-plum-900">3.</span> Once we confirm payment, your page goes live and hosts can contact you.</li>
            </ol>
            <Link href="/dashboard/vendor" prefetch={false} className="btn-gold mt-6">
              <Store className="h-4 w-4" /> Register as a vendor
            </Link>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
