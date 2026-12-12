import Image from "next/image";
import { Link2, HandCoins, ShieldCheck } from "lucide-react";
import table from "../../../public/images/reception-red-gold-table.jpg";
import rings from "../../../public/images/rings-on-flower.jpg";

const points = [
  {
    Icon: Link2,
    title: "One link for everyone",
    text: "Family, friends, the choir and colleagues see the same page, updates and countdown.",
  },
  {
    Icon: HandCoins,
    title: "Contributions, your way",
    text: "Guests send money to your own account. You confirm it, the wall thanks them.",
  },
  {
    Icon: ShieldCheck,
    title: "Ushers who know your guests",
    text: "Every RSVP gets an access code our ushers check at the gate.",
  },
];

export function About() {
  return (
    <section id="how" className="relative overflow-hidden bg-cream-100 py-20 sm:py-28">
      <div className="mx-auto grid max-w-7xl items-center gap-14 px-5 sm:px-8 lg:grid-cols-[1.05fr_1fr] lg:gap-20">
        {/* Photo collage */}
        <div className="relative mx-auto w-full max-w-xl pb-16 sm:pb-20">
          <div className="relative aspect-[4/3] overflow-hidden rounded-[2rem] shadow-2xl shadow-plum-900/20">
            <Image
              src={table}
              alt="A red and gold reception table with tall rose centrepieces and candles"
              fill
              placeholder="blur"
              sizes="(min-width: 1024px) 40vw, 90vw"
              className="object-cover object-[50%_35%]"
            />
          </div>
          <div className="absolute right-0 bottom-0 w-[46%] overflow-hidden rounded-[1.6rem] border-[6px] border-cream-100 shadow-xl shadow-plum-900/25 sm:-right-6">
            <div className="relative aspect-[4/5]">
              <Image
                src={rings}
                alt="Wedding rings resting on a white dahlia"
                fill
                placeholder="blur"
                sizes="(min-width: 1024px) 18vw, 45vw"
                className="object-cover"
              />
            </div>
          </div>
        </div>

        <div>
          <p className="eyebrow eyebrow-start">How YIN works</p>
          <h2 className="heading-display mt-5 text-4xl text-plum-900 sm:text-5xl">
            One page that does what five group chats can’t
          </h2>
          <p className="mt-6 max-w-lg leading-relaxed text-ink/75">
            YIN gives your wedding, naming ceremony or burial a single page: the story, the photos, the programme, a
            live countdown, one chat for everyone invited, and a place for guests to send contributions straight to
            your account.
          </p>

          <ul className="mt-10 grid gap-8 sm:grid-cols-3 sm:gap-0 sm:divide-x sm:divide-plum-900/15">
            {points.map(({ Icon, title, text }) => (
              <li key={title} className="text-center sm:px-5 first:sm:pl-0 last:sm:pr-0">
                <Icon className="mx-auto h-8 w-8 text-plum-800" strokeWidth={1.3} />
                <h3 className="mt-3 text-[0.95rem] leading-snug font-medium text-plum-900">{title}</h3>
                <p className="mt-2 text-[0.82rem] leading-relaxed text-ink/65">{text}</p>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
