import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { CalendarDays, MapPin } from "lucide-react";
import { Botanical } from "@/components/icons";
import { Logo } from "@/components/logo";
import { loadEventPage, loadEventPageForViewer } from "@/lib/load-event";
import { DraftBar } from "@/components/event/draft-bar";
import { formatDateShort } from "@/lib/format";

export async function generateMetadata({ params }: PageProps<"/e/[slug]/programme">): Promise<Metadata> {
  const ev = await loadEventPage((await params).slug);
  if (!ev) return { title: "Event page", robots: { index: false } };
  return { title: `Order of programme · ${ev.title}`, robots: ev.sample ? undefined : { index: false } };
}

export default function ProgrammeRoute({ params }: PageProps<"/e/[slug]/programme">) {
  return (
    <Suspense fallback={<div className="ev-velvet min-h-dvh" />}>
      <Programme params={params} />
    </Suspense>
  );
}

const longDate = new Intl.DateTimeFormat("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
const fmtTime = (t: string) => {
  const [h, m] = t.split(":").map(Number);
  return `${h % 12 || 12}${m ? `:${String(m).padStart(2, "0")}` : ""}${h < 12 ? "am" : "pm"}`;
};

async function Programme({ params }: Pick<PageProps<"/e/[slug]/programme">, "params">) {
  const { slug } = await params;
  const ev = await loadEventPageForViewer(slug);
  if (!ev) notFound();
  const place = [ev.venue, ev.city].filter(Boolean).join(", ");
  const dateLabel = longDate.format(new Date(`${ev.date}T12:00:00Z`)) + (ev.time ? `, ${fmtTime(ev.time)}` : "");

  return (
    <main className="min-h-dvh bg-cream-50">
      <DraftBar ev={ev} />
      <header className="ev-velvet relative overflow-hidden px-6 pt-8 pb-14 text-center text-cream-50">
        <Botanical className="pointer-events-none absolute -top-8 -left-14 w-48 text-gold-300/15" />
        <Botanical className="pointer-events-none absolute -right-14 -bottom-8 w-48 rotate-180 text-gold-300/15" />
        <div className="relative">
          <div className="flex justify-center">
            <Logo />
          </div>
          <p className="mt-10 text-xs font-medium tracking-[0.28em] text-gold-300 uppercase">Order of programme</p>
          <h1 className="heading-display mx-auto mt-4 max-w-xl text-4xl text-gold-300 italic sm:text-5xl">{ev.title}</h1>
          {ev.subtitle && <p className="mt-3 text-cream-50/80">{ev.subtitle}</p>}
          <p className="mt-5 flex flex-wrap justify-center gap-x-5 gap-y-2 text-sm text-cream-50/85">
            <span className="inline-flex items-center gap-1.5"><CalendarDays className="h-4 w-4 text-gold-400" />{dateLabel}</span>
            {place && <span className="inline-flex items-center gap-1.5"><MapPin className="h-4 w-4 text-gold-400" />{place}</span>}
          </p>
        </div>
      </header>

      <section className="mx-auto max-w-xl px-6 py-10">
        {ev.programme.length > 0 ? (
          <ol className="relative">
            {ev.programme.map((p, i) => (
              <li key={i} className="grid grid-cols-[4.75rem_1fr] gap-4 border-b border-plum-900/10 py-4 last:border-0">
                <span className="pt-1 text-sm font-semibold text-gold-700 tabular-nums">{p.time || "—"}</span>
                <span className="font-display text-xl leading-snug text-ink">{p.item}</span>
              </li>
            ))}
          </ol>
        ) : (
          <p className="py-10 text-center text-ink/70">The order of programme will be shared here soon.</p>
        )}

        <div className="mt-10 text-center">
          <Link href={`/e/${ev.slug}`} className="btn-plum">
            See the full event page
          </Link>
          <p className="mt-4 text-xs text-ink/60">{formatDateShort(ev.date)} · Made with YIN</p>
        </div>
      </section>
    </main>
  );
}
