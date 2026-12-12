import Image, { type StaticImageData } from "next/image";
import { Baby, Cake, Flower2, Gem, Sparkles } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { SectionHeading } from "./section-heading";
import couple from "../../../public/images/couple-wedding-portrait.jpg";
import baby from "../../../public/images/naming-baby.jpg";
import burial from "../../../public/images/burial-white-casket.jpg";
import birthday from "../../../public/images/birthday-burgundy-backdrop.jpg";
import decor from "../../../public/images/stage-floral-arch-sofa.jpg";

const items: { title: string; text: string; img: StaticImageData; alt: string; pos: string; Icon: LucideIcon }[] = [
  { title: "Weddings", text: "Your story, the trains, aso-ebi colours and the registry", img: couple, alt: "A bride and groom in white, foreheads close", pos: "50% 30%", Icon: Gem },
  { title: "Child naming", text: "The names, their meanings and the godparents", img: baby, alt: "A baby lying on soft blue fabric", pos: "50% 40%", Icon: Baby },
  { title: "Burials & memorials", text: "The life story, order of service and condolences", img: burial, alt: "A white casket with a bouquet of white flowers", pos: "50% 55%", Icon: Flower2 },
  { title: "Birthdays & thanksgivings", text: "Milestones, programme and the guest list", img: birthday, alt: "A burgundy and gold birthday backdrop with candles", pos: "50% 45%", Icon: Cake },
  { title: "Decor & styling", text: "Stages, florals and tables set in your colours", img: decor, alt: "A floral arch over a cream and gold sofa", pos: "50% 45%", Icon: Sparkles },
];

export function Occasions() {
  return (
    <section id="events" className="relative bg-gradient-to-b from-plum-900 to-plum-950 py-20 sm:py-24">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <SectionHeading eyebrow="Our occasions" title="A page for every special occasion" />

        <ul className="mt-14 grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 md:grid-cols-3 lg:grid-cols-5">
          {items.map(({ title, text, img, alt, pos, Icon }) => (
            <li key={title} className="group text-center last:col-span-2 last:mx-auto last:w-1/2 md:last:col-span-1 md:last:w-full">
              <div className="relative">
                <div className="relative aspect-[4/3.4] overflow-hidden rounded-2xl ring-1 ring-gold-500/20">
                  <Image
                    src={img}
                    alt={alt}
                    fill
                    placeholder="blur"
                    sizes="(min-width: 1024px) 18vw, (min-width: 768px) 30vw, 45vw"
                    className="object-cover transition duration-700 group-hover:scale-105"
                    style={{ objectPosition: pos }}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-plum-950/50 to-transparent" />
                </div>
                <span className="absolute -bottom-6 left-1/2 grid h-12 w-12 -translate-x-1/2 place-items-center rounded-full border border-gold-400 bg-plum-900 text-gold-300 shadow-lg">
                  <Icon className="h-5 w-5" strokeWidth={1.5} />
                </span>
              </div>
              <h3 className="mt-9 font-display text-xl font-semibold text-cream-50">{title}</h3>
              <p className="mx-auto mt-1.5 max-w-[14rem] text-[0.8rem] leading-relaxed text-cream-50/65">{text}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
