import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Play } from "lucide-react";
import { eventTypes } from "@/lib/site";
import hero from "../../../public/images/stage-floral-chandelier-hero.jpg";

export function Hero() {
  return (
    <section className="relative isolate overflow-hidden bg-plum-950">
      {/* Photo: full-bleed on mobile, right panel on desktop */}
      <div className="absolute inset-0 -z-10 lg:left-[42%]">
        <Image
          src={hero}
          alt="A glowing event stage with a cream sofa under floral rings and candlelight"
          fill
          preload
          placeholder="blur"
          sizes="(min-width: 1024px) 58vw, 100vw"
          className="object-cover object-[50%_40%]"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-plum-950 via-plum-950/80 to-plum-950/40 lg:bg-gradient-to-r lg:from-plum-950 lg:via-plum-950/40 lg:to-transparent" />
        <div className="absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-plum-950/90 to-transparent" />
      </div>

      <div className="mx-auto flex min-h-[92svh] max-w-7xl items-center px-5 pt-28 pb-20 sm:px-8 lg:min-h-[44rem]">
        <div className="max-w-xl">
          <span className="block h-px w-20 bg-gold-400" />
          <h1 className="heading-display mt-6 text-[3.1rem] text-gold-300 italic sm:text-6xl lg:text-[4.4rem]">
            Every guest.
            <br />
            One page.
          </h1>
          <p className="mt-4 font-display text-2xl text-cream-50 italic sm:text-3xl">No more WhatsApp groups.</p>

          <ul className="mt-7 flex flex-wrap gap-x-5 gap-y-2 text-[0.95rem] text-cream-50/90 lg:gap-x-0">
            {eventTypes.map((t, i) => (
              <li key={t} className="flex items-center gap-2 lg:gap-0">
                <span className="h-1.5 w-1.5 rotate-45 bg-gold-400 lg:hidden" aria-hidden="true" />
                {i > 0 && <span className="mx-3 hidden h-4 w-px bg-gold-400/70 lg:block" aria-hidden="true" />}
                {t}
              </li>
            ))}
          </ul>

          <p className="mt-6 max-w-md text-[0.98rem] leading-relaxed font-light text-cream-50/75">
            The story, the photos, the programme, a live countdown, one chat for everyone invited, and contributions
            straight to your account, by name or anonymously.
          </p>

          <div className="mt-9 flex flex-wrap gap-4">
            <Link href="/#book" className="btn-gold">
              Create your event page
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link href="/#events" className="btn-outline-light">
              <Play className="h-3.5 w-3.5 fill-current" />
              See a sample wedding
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
