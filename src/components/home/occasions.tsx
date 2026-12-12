import Image, { type StaticImageData } from "next/image";
import { Baby, Cake, Flower2, Gem } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import couple from "../../../public/images/couple-wedding-portrait.jpg";
import baby from "../../../public/images/naming-baby.jpg";
import burial from "../../../public/images/burial-white-casket.jpg";
import birthday from "../../../public/images/birthday-burgundy-backdrop.jpg";

const types: { title: string; img: StaticImageData; pos: string; Icon: LucideIcon }[] = [
  { title: "Weddings", img: couple, pos: "50% 30%", Icon: Gem },
  { title: "Child naming", img: baby, pos: "50% 40%", Icon: Baby },
  { title: "Burials & memorials", img: burial, pos: "50% 55%", Icon: Flower2 },
  { title: "Birthdays & thanksgivings", img: birthday, pos: "50% 45%", Icon: Cake },
];

const index = [
  { label: "Live countdown to the day", n: "01" },
  { label: "Story, photos and programme", n: "02" },
  { label: "One chat for every guest", n: "03" },
  { label: "Contributions, named or anonymous", n: "04" },
];

/** The prototype's event-type strip and feature index, as photo cards on plum. */
export function Occasions() {
  return (
    <section className="relative bg-gradient-to-b from-plum-950 to-plum-900 pt-6 pb-20 sm:pb-24">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <ul className="grid grid-cols-2 gap-x-4 gap-y-12 sm:gap-x-6 lg:grid-cols-4">
          {types.map(({ title, img, pos, Icon }) => (
            <li key={title} className="group text-center">
              <div className="relative">
                <div className="relative aspect-[4/3.3] overflow-hidden rounded-2xl ring-1 ring-gold-500/20">
                  <Image
                    src={img}
                    alt=""
                    fill
                    placeholder="blur"
                    sizes="(min-width: 1024px) 22vw, 45vw"
                    className="object-cover transition duration-700 group-hover:scale-105"
                    style={{ objectPosition: pos }}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-plum-950/50 to-transparent" />
                </div>
                <span className="absolute -bottom-6 left-1/2 grid h-12 w-12 -translate-x-1/2 place-items-center rounded-full border border-gold-400 bg-plum-900 text-gold-300 shadow-lg">
                  <Icon className="h-5 w-5" strokeWidth={1.5} />
                </span>
              </div>
              <h2 className="mt-9 font-display text-xl font-semibold text-cream-50 sm:text-2xl">{title}</h2>
            </li>
          ))}
        </ul>

        <ol className="mt-16 grid gap-x-12 border-y border-gold-500/25 py-6 sm:grid-cols-2">
          {index.map((ix) => (
            <li key={ix.n} className="flex items-baseline gap-3 py-2.5 text-cream-50/85">
              <span>{ix.label}</span>
              <span className="mb-1 flex-1 border-b border-dotted border-gold-500/40" aria-hidden="true" />
              <span className="font-display text-xl font-semibold text-gold-300">{ix.n}</span>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
