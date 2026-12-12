import Image from "next/image";
import stairs from "../../../public/images/bride-bridesmaids-stairs.jpg";
import glow from "../../../public/images/stage-white-glow.jpg";
import pink from "../../../public/images/reception-pink-white.jpg";
import drapes from "../../../public/images/ceremony-red-drapes.jpg";
import orange from "../../../public/images/table-orange-white.jpg";

const photos = [stairs, glow, pink, drapes, orange];

/** A row of event photographs. Decorative, so no added copy. */
export function Gallery() {
  return (
    <section id="gallery" aria-label="Photographs" className="bg-cream-50 py-14 sm:py-16">
      <ul className="mx-auto grid max-w-7xl grid-cols-2 gap-4 px-5 sm:grid-cols-3 sm:px-8 lg:grid-cols-5">
        {photos.map((img, i) => (
          <li
            key={img.src}
            className={`group relative aspect-[4/5] overflow-hidden rounded-2xl shadow-md shadow-plum-900/10 ${
              i === 4 ? "hidden sm:block" : ""
            } ${i === 3 ? "sm:hidden lg:block" : ""}`}
          >
            <Image
              src={img}
              alt=""
              fill
              placeholder="blur"
              sizes="(min-width: 1024px) 18vw, (min-width: 640px) 30vw, 45vw"
              className="object-cover transition duration-700 group-hover:scale-105"
            />
          </li>
        ))}
      </ul>
    </section>
  );
}
