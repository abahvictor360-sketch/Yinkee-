import Image from "next/image";
import { ClipboardList, Flower, Timer, UsersRound } from "lucide-react";
import table from "../../../public/images/reception-red-gold-table.jpg";

export const serviceList = [
  { Icon: ClipboardList, title: "Full event planning", text: "Budget, vendors, timeline and programme, handled from the first meeting until the last guest goes home." },
  { Icon: UsersRound, title: "Ushering", text: "Trained, uniformed ushers for the gate, seating, the gifts table and VIP care. Every guest is checked against your RSVP list." },
  { Icon: Flower, title: "Decor & setup", text: "Tables, drapes, flowers and balloon work in your colours, set up and cleared by our team." },
  { Icon: Timer, title: "Day-of coordination", text: "One YIN lead runs the timeline on the day so the family can enjoy it." },
];

export function Services() {
  return (
    <section id="services" className="relative overflow-hidden bg-plum-900 py-20 sm:py-28">
      <div className="pointer-events-none absolute -top-40 -right-40 h-[30rem] w-[30rem] rounded-full bg-plum-600/30 blur-3xl" />
      <div className="relative mx-auto grid max-w-7xl items-center gap-14 px-5 sm:px-8 lg:grid-cols-2 lg:gap-20">
        <div>
          <p className="eyebrow eyebrow-start text-gold-400">Planning & ushering</p>
          <h2 className="heading-display mt-5 text-4xl text-cream-50 sm:text-5xl">
            YIN on the day
            <span className="mt-2 block text-gold-300 italic">Smooth event, happy guests!</span>
          </h2>

          <ul className="mt-10 grid gap-x-8 gap-y-8 sm:grid-cols-2">
            {serviceList.map(({ Icon, title, text }) => (
              <li key={title} className="flex gap-4">
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full border border-gold-400/70 text-gold-300">
                  <Icon className="h-5 w-5" strokeWidth={1.5} />
                </span>
                <div>
                  <h3 className="font-display text-xl font-semibold text-cream-50">{title}</h3>
                  <p className="mt-1 text-sm leading-relaxed text-cream-50/65">{text}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>

        <figure className="relative">
          <div className="absolute -inset-3 rounded-[2.2rem] border border-gold-500/40" aria-hidden="true" />
          <div className="relative aspect-[5/5.4] overflow-hidden rounded-[2rem]">
            <Image
              src={table}
              alt=""
              fill
              placeholder="blur"
              sizes="(min-width: 1024px) 45vw, 90vw"
              className="object-cover object-[50%_40%]"
            />
          </div>
          <figcaption className="mt-6 text-center font-display text-lg text-cream-50/80 italic">
            A YIN table setting.
          </figcaption>
        </figure>
      </div>
    </section>
  );
}
