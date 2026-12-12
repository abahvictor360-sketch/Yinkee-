import Image from "next/image";
import Link from "next/link";
import { Heart, Link2, MapPinned } from "lucide-react";
import cheers from "../../../public/images/date-cheers.jpg";
import { getPricing } from "@/lib/settings";
import { formatNaira } from "@/lib/format";

const steps = [
  { Icon: MapPinned, title: "Add your options", text: "Country, city, hotel, restaurant and the places you’d love to go." },
  { Icon: Link2, title: "Send one link", text: "Your partner opens it on their phone. No app to install." },
  { Icon: Heart, title: "See their picks", text: "Their choices show on your account. They can plan one for you too." },
];

export async function PlanDate() {
  const { planningFees } = await getPricing();
  return (
    <section id="dates" className="relative overflow-hidden bg-plum-950 py-20 text-cream-50 sm:py-28">
      <div className="mx-auto grid max-w-7xl items-center gap-14 px-5 sm:px-8 lg:grid-cols-[1.05fr_1fr] lg:gap-20">
        <div className="lg:order-2">
          <div className="relative mx-auto aspect-[736/1102] w-full max-w-sm overflow-hidden rounded-[2rem] shadow-2xl shadow-black/40 ring-1 ring-gold-400/30">
            <Image src={cheers} alt="Two people raising drinks to each other across a table on a date" fill placeholder="blur" sizes="(min-width: 1024px) 24rem, 90vw" className="object-cover" />
          </div>
        </div>

        <div className="lg:order-1">
          <p className="eyebrow eyebrow-start text-gold-300">Plan a date</p>
          <h2 className="heading-display mt-5 text-4xl text-gold-300 italic sm:text-5xl">Plan your date together</h2>
          <p className="mt-4 max-w-lg text-lg leading-relaxed text-cream-50/80">
            Make a shortlist, send the link, and let the one you love choose where you go.
          </p>

          <ol className="mt-10 space-y-7">
            {steps.map(({ Icon, title, text }) => (
              <li key={title} className="flex gap-5">
                <span className="grid h-12 w-12 shrink-0 place-items-center rounded-full border border-gold-400/50 text-gold-300">
                  <Icon className="h-5 w-5" strokeWidth={1.4} />
                </span>
                <div>
                  <h3 className="font-display text-2xl font-semibold text-cream-50">{title}</h3>
                  <p className="mt-1 leading-relaxed text-cream-50/75">{text}</p>
                </div>
              </li>
            ))}
          </ol>

          <div className="mt-10 flex flex-wrap items-center gap-4">
            <Link href="/dashboard/dates/new" prefetch={false} className="btn-gold">
              <Heart className="h-4 w-4" /> Plan a date
            </Link>
            <Link href="/pricing" className="btn-outline-light">
              Want YIN to plan it? {formatNaira(planningFees.Date)}
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
