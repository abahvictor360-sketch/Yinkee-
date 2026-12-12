import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { sampleEvents } from "@/lib/sample-events";
import { InDays } from "./in-days";

const fmt = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "Africa/Lagos" });

export function Upcoming() {
  return (
    <section id="events" className="bg-cream-200/60 py-20 sm:py-24">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <span className="block h-px w-14 bg-gold-600" aria-hidden="true" />
            <h2 className="heading-display mt-5 text-4xl text-plum-900 sm:text-5xl">Coming up on YIN</h2>
          </div>
          <Link href="/#events" className="group inline-flex min-h-11 items-center gap-2 font-medium text-gold-700 hover:text-plum-900">
            All public events
            <ArrowRight className="h-4 w-4 transition group-hover:translate-x-0.5" />
          </Link>
        </div>

        <ul className="mt-12 grid gap-6 md:grid-cols-3">
          {sampleEvents.map((e) => (
            <li
              key={e.slug}
              className="group relative overflow-hidden rounded-3xl bg-white focus-within:ring-2 focus-within:ring-gold-500 shadow-lg shadow-plum-900/5 ring-1 ring-plum-900/5 transition hover:-translate-y-1 hover:shadow-xl"
            >
              <div className="relative aspect-[16/11] overflow-hidden">
                <Image
                  src={e.img}
                  alt=""
                  fill
                  placeholder="blur"
                  sizes="(min-width: 768px) 30vw, 90vw"
                  className="object-cover object-[50%_35%] transition duration-700 group-hover:scale-105"
                />
              </div>
              <div className="p-6">
                <p className="text-xs font-medium tracking-[0.18em] text-gold-700 uppercase">
                  {e.type}
                  <InDays date={`${e.date}T11:00:00+01:00`} />
                </p>
                <h3 className="mt-2 font-display text-2xl font-semibold text-plum-900">
                  <Link href={`/e/${e.slug}`} className="after:absolute after:inset-0 focus-visible:outline-none">
                    {e.title}
                  </Link>
                </h3>
                <p className="mt-1.5 text-sm text-ink/70">
                  {fmt.format(new Date(`${e.date}T12:00:00Z`))} · {e.city}
                </p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
