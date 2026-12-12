"use client";

import Image, { type StaticImageData } from "next/image";
import { useState } from "react";
import { SectionHeading } from "./section-heading";
import stairs from "../../../public/images/bride-bridesmaids-stairs.jpg";
import drapes from "../../../public/images/ceremony-red-drapes.jpg";
import glow from "../../../public/images/stage-white-glow.jpg";
import pink from "../../../public/images/reception-pink-white.jpg";
import autumn from "../../../public/images/table-autumn-brown.jpg";
import orange from "../../../public/images/table-orange-white.jpg";
import redGold from "../../../public/images/reception-red-gold-table.jpg";
import arch from "../../../public/images/stage-floral-arch-sofa.jpg";
import birthday from "../../../public/images/birthday-burgundy-backdrop.jpg";
import couple from "../../../public/images/couple-wedding-portrait.jpg";

type Cat = "Weddings" | "Receptions" | "Stages" | "Birthdays";
const filters: ("All" | Cat)[] = ["All", "Weddings", "Receptions", "Stages", "Birthdays"];

const photos: { img: StaticImageData; alt: string; cat: Cat }[] = [
  { img: stairs, alt: "A bride on a staircase with bridesmaids in blush gowns", cat: "Weddings" },
  { img: glow, alt: "A white stage with glowing curved panels and a tiered cake", cat: "Stages" },
  { img: pink, alt: "White reception tables with tall pink rose centrepieces", cat: "Receptions" },
  { img: drapes, alt: "An outdoor ceremony with red and white drapes and white chairs", cat: "Weddings" },
  { img: birthday, alt: "A burgundy birthday backdrop with gold leaves and candles", cat: "Birthdays" },
  { img: orange, alt: "A long white table with orange napkins and gold cutlery", cat: "Receptions" },
  { img: arch, alt: "A floral arch over a gold-trimmed sofa", cat: "Stages" },
  { img: autumn, alt: "An autumn table in brown, cream and copper roses", cat: "Receptions" },
  { img: couple, alt: "A couple in white sharing a quiet moment", cat: "Weddings" },
  { img: redGold, alt: "A red and gold table with tall gold vases", cat: "Receptions" },
];

export function Gallery() {
  const [active, setActive] = useState<(typeof filters)[number]>("All");
  const shown = active === "All" ? photos.slice(0, 5) : photos.filter((p) => p.cat === active).slice(0, 5);

  return (
    <section id="gallery" className="bg-cream-50 py-20 sm:py-24">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="flex flex-col items-center gap-8 lg:flex-row lg:items-end lg:justify-between">
          <div className="text-center lg:text-left">
            <p className="eyebrow justify-center lg:justify-start">Our gallery</p>
            <h2 className="heading-display mt-4 text-4xl text-plum-900 sm:text-5xl">A glimpse of our celebrations</h2>
          </div>
          <div className="flex flex-wrap justify-center gap-2" role="group" aria-label="Filter gallery">
            {filters.map((f) => (
              <button
                key={f}
                type="button"
                aria-pressed={active === f}
                onClick={() => setActive(f)}
                className={`min-h-11 rounded-full border px-5 text-sm transition ${
                  active === f
                    ? "border-plum-900 bg-plum-900 text-cream-50"
                    : "border-plum-900/30 text-plum-900 hover:border-plum-900"
                }`}
              >
                {f}
              </button>
            ))}
          </div>
        </div>

        <ul aria-live="polite" className="mt-12 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
          {shown.map((p, i) => (
            <li
              key={p.alt}
              className={`group relative aspect-[4/5] overflow-hidden rounded-2xl shadow-md shadow-plum-900/10 ${
                i === 4 ? "hidden sm:block" : ""
              } ${i === 3 ? "sm:hidden lg:block" : ""}`}
            >
              <Image
                src={p.img}
                alt={p.alt}
                fill
                placeholder="blur"
                sizes="(min-width: 1024px) 18vw, (min-width: 640px) 30vw, 45vw"
                className="object-cover transition duration-700 group-hover:scale-105"
              />
              <span className="absolute bottom-3 left-3 rounded-full bg-plum-950/70 px-3 py-1 text-[0.7rem] tracking-wide text-gold-100 opacity-0 backdrop-blur transition group-hover:opacity-100">
                {p.cat}
              </span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
