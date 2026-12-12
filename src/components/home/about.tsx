import Image from "next/image";
import { HandCoins, Link2, ShieldCheck } from "lucide-react";
import stage from "../../../public/images/stage-white-glow.jpg";
import rings from "../../../public/images/rings-on-flower.jpg";

const points = [
  {
    Icon: Link2,
    title: "One link for everyone",
    text: "Share a single link instead of adding people to five different groups. Family, friends, the choir and colleagues all see the same page, the same updates and the same countdown.",
  },
  {
    Icon: HandCoins,
    title: "Contributions, your way",
    text: "Guests send money directly to the account numbers you list. They tap “I’ve sent it”, you confirm when it lands, and the public wall thanks them by name, or anonymously if they prefer.",
  },
  {
    Icon: ShieldCheck,
    title: "Ushers who know your guests",
    text: "Every RSVP gets an access code. On the day, YIN ushers check codes at the door and seat people where you planned, so the family is not managing the gate.",
  },
];

export function About() {
  return (
    <section id="how" className="relative overflow-hidden bg-cream-100 py-20 sm:py-28">
      <div className="mx-auto grid max-w-7xl items-center gap-14 px-5 sm:px-8 lg:grid-cols-[1fr_1.05fr] lg:gap-20">
        <div className="relative mx-auto w-full max-w-xl pb-16 sm:pb-20">
          <div className="relative aspect-[4/3] overflow-hidden rounded-[2rem] shadow-2xl shadow-plum-900/20">
            <Image
              src={stage}
              alt=""
              fill
              placeholder="blur"
              sizes="(min-width: 1024px) 40vw, 90vw"
              className="object-cover object-center"
            />
          </div>
          <div className="absolute right-0 bottom-0 w-[46%] overflow-hidden rounded-[1.6rem] border-[6px] border-cream-100 shadow-xl shadow-plum-900/25 sm:-right-6">
            <div className="relative aspect-[4/5]">
              <Image src={rings} alt="" fill placeholder="blur" sizes="(min-width: 1024px) 18vw, 45vw" className="object-cover" />
            </div>
          </div>
        </div>

        <div>
          <span className="block h-px w-14 bg-gold-600" aria-hidden="true" />
          <h2 className="heading-display mt-5 text-4xl text-plum-900 sm:text-5xl">How it works</h2>

          <ul className="mt-10 space-y-8">
            {points.map(({ Icon, title, text }) => (
              <li key={title} className="flex gap-5">
                <span className="grid h-12 w-12 shrink-0 place-items-center rounded-full border border-gold-600/60 text-plum-800">
                  <Icon className="h-5 w-5" strokeWidth={1.4} />
                </span>
                <div>
                  <h3 className="font-display text-2xl font-semibold text-plum-900">{title}</h3>
                  <p className="mt-1.5 leading-relaxed text-ink/75">{text}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
