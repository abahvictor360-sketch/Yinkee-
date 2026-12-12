import Image from "next/image";
import { CalendarDays, MapPin, MessageCircle } from "lucide-react";
import { sampleEvents } from "@/lib/sample-events";
import { SectionHeading } from "./section-heading";

const fmt = new Intl.DateTimeFormat("en-NG", { weekday: "short", day: "numeric", month: "short", year: "numeric", timeZone: "Africa/Lagos" });

export function Upcoming() {
  return (
    <section className="bg-cream-200/60 py-20 sm:py-24">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <SectionHeading eyebrow="Coming up on YIN" title="Public events" tone="light" />
        <p className="mx-auto mt-4 max-w-xl text-center text-sm text-ink/65">
          Events whose hosts chose to list them. Private events are reachable only through the host’s link.
        </p>

        <ul className="mt-12 grid gap-6 md:grid-cols-3">
          {sampleEvents.map((e) => (
            <li
              key={e.slug}
              className="group overflow-hidden rounded-3xl bg-white shadow-lg shadow-plum-900/5 ring-1 ring-plum-900/5 transition hover:-translate-y-1 hover:shadow-xl"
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
                <span className="absolute top-4 left-4 rounded-full bg-plum-950/80 px-3 py-1 text-xs tracking-wide text-gold-300 backdrop-blur">
                  {e.type}
                </span>
              </div>
              <div className="p-6">
                <h3 className="font-display text-2xl font-semibold text-plum-900">{e.title}</h3>
                <ul className="mt-3 space-y-1.5 text-sm text-ink/70">
                  <li className="flex items-center gap-2">
                    <CalendarDays className="h-4 w-4 text-gold-600" />
                    {fmt.format(new Date(`${e.date}T12:00:00Z`))}
                  </li>
                  <li className="flex items-center gap-2">
                    <MapPin className="h-4 w-4 text-gold-600" />
                    {e.venue}, {e.city}
                  </li>
                  <li className="flex items-center gap-2">
                    <MessageCircle className="h-4 w-4 text-gold-600" />
                    {e.members} guests in the chat
                  </li>
                </ul>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
