import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { AtSign, CalendarDays, Gift, Hash, MapPin, Navigation, Phone } from "lucide-react";
import { Botanical, WhatsAppIcon } from "@/components/icons";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { EventPhoto } from "@/components/event/photo";
import { Countdown } from "@/components/event/countdown";
import { EventGallery } from "@/components/event/gallery";
import { CopyNumber } from "@/components/event/copy-number";
import { RsvpForm } from "@/components/event/rsvp-form";
import { GiveForm } from "@/components/event/give-form";
import { loadEventPage, loadEventPageForViewer } from "@/lib/load-event";
import { DraftBar } from "@/components/event/draft-bar";
import { CelebrationCount, Confetti, ConfettiButton } from "@/components/event/confetti";
import { Wishes } from "@/components/event/wishes";
import { Reveal } from "@/components/event/reveal";
import { Games } from "@/components/event/games";
import { confettiTypes, hasGames, socialLabel, socialUrl, wishesCopy } from "@/lib/page-extras";
import { copyFor, eventStart, groupNotes, isOn, mapUrl, type EventPage } from "@/lib/event-page";
import { formatDateShort, formatNaira } from "@/lib/format";

export async function generateMetadata({ params }: PageProps<"/e/[slug]">): Promise<Metadata> {
  const ev = await loadEventPage((await params).slug);
  if (!ev) return { title: "Event page", robots: { index: false } };
  const copy = copyFor(ev);
  return {
    title: ev.title,
    description: `${copy.kicker} ${ev.title} · ${formatDateShort(ev.date)}${ev.city ? ` · ${ev.city}` : ""}`,
    robots: ev.sample ? undefined : { index: false },
  };
}

export default function EventPageRoute({ params }: PageProps<"/e/[slug]">) {
  return (
    <Suspense fallback={<div className="ev-velvet min-h-dvh" />}>
      <EventPageBody params={params} />
    </Suspense>
  );
}

const longDate = new Intl.DateTimeFormat("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
const fmtTime = (t: string) => {
  const [h, m] = t.split(":").map(Number);
  return `${h % 12 || 12}${m ? `:${String(m).padStart(2, "0")}` : ""}${h < 12 ? "am" : "pm"}`;
};
const intl = (phone: string) => "234" + phone.replace(/\D/g, "").replace(/^0/, "").replace(/^234/, "");

async function EventPageBody({ params }: Pick<PageProps<"/e/[slug]">, "params">) {
  const { slug } = await params;
  const ev = await loadEventPageForViewer(slug);
  if (!ev) notFound();

  const copy = copyFor(ev);
  const dateShort = formatDateShort(ev.date);
  const dateLabel = longDate.format(new Date(`${ev.date}T12:00:00Z`)) + (ev.time ? `, ${fmtTime(ev.time)}` : "");
  const place = [ev.venue, ev.city].filter(Boolean).join(", ");
  const groups = [...new Set(ev.people.map((p) => p.group || "Family"))];
  const showGive = isOn(ev, "give") && ev.accounts.length > 0;
  const showRsvp = isOn(ev, "rsvp");
  const galleryUrls = ev.gallery.filter((g): g is string => typeof g === "string");
  const games = ev.type === "Burial" ? { ...ev.games, memory: false, quiz: [] } : ev.games;
  const showGames = hasGames(games, galleryUrls.length);
  const showWishes = isOn(ev, "wishes");
  const wish = wishesCopy[ev.type];
  const celebrating = ev.type !== "Burial";

  return (
    <>
      <SiteHeader />
      <DraftBar ev={ev} />
      {ev.confetti && confettiTypes.includes(ev.type) && <Confetti />}
      <main className="overflow-x-clip">
        {/* ── Hero ── */}
        <section id="top" className="ev-velvet relative grid min-h-dvh place-items-center overflow-hidden px-6 pt-28 pb-24 text-center text-cream-50">
          <Botanical className="pointer-events-none absolute -top-10 -left-16 hidden w-72 text-gold-300/15 md:block" />
          <Botanical className="pointer-events-none absolute -right-16 -bottom-10 hidden w-72 rotate-180 text-gold-300/15 md:block" />
          <div className="relative max-w-2xl">
            {ev.cover && (
              <div className="ev-rise relative mx-auto mb-8 aspect-[3/4] w-[min(64vw,260px)]">
                <div className="ev-ring absolute -inset-3 rounded-full border border-dashed border-gold-300/60" aria-hidden="true" />
                <div className="absolute inset-0 overflow-hidden rounded-full bg-cream-50 p-1.5 shadow-[0_25px_60px_-15px_rgba(0,0,0,0.7)]">
                  <div className="relative h-full w-full overflow-hidden rounded-full">
                    <EventPhoto src={ev.cover} alt={ev.title} sizes="260px" preload className="object-[50%_28%]" />
                  </div>
                </div>
              </div>
            )}
            <p className="ev-rise text-[0.72rem] font-medium tracking-[0.34em] text-gold-300 uppercase [animation-delay:150ms]">{copy.kicker}</p>
            <h1 className="ev-rise heading-display mt-3 text-5xl leading-[1.04] text-cream-50 [animation-delay:250ms] sm:text-7xl">{ev.title}</h1>
            {ev.subtitle && <p className="ev-rise mt-2 font-display text-2xl text-gold-100 [animation-delay:300ms]">{ev.subtitle}</p>}
            {ev.intro && <p className="ev-rise mx-auto mt-5 max-w-xl text-base leading-relaxed text-cream-50/85 [animation-delay:350ms]">{ev.intro}</p>}
            <div className="ev-rise mt-7 flex flex-col items-center gap-2 text-sm text-cream-50/90 [animation-delay:450ms] sm:flex-row sm:justify-center sm:gap-6">
              <span className="inline-flex items-center gap-2">
                <CalendarDays className="h-4 w-4 text-gold-300" /> {dateLabel}
              </span>
              {place && (
                <span className="inline-flex items-center gap-2">
                  <MapPin className="h-4 w-4 text-gold-300" /> {place}
                </span>
              )}
            </div>
            <p className="ev-rise mt-2 text-sm text-cream-50/75 [animation-delay:500ms]">Hosted by {ev.host}</p>
            <div className="ev-rise mt-8 flex flex-wrap justify-center gap-3 [animation-delay:600ms]">
              {showRsvp && (
                <a href="#rsvp" className="btn-gold min-h-11">
                  RSVP
                </a>
              )}
              {showGive && (
                <a href="#give" className="btn-outline-light min-h-11">
                  <Gift className="h-4 w-4" /> {copy.giveShort}
                </a>
              )}
              {celebrating && <ConfettiButton slug={ev.slug} initial={ev.celebrations} />}
            </div>
            {celebrating && <CelebrationCount initial={ev.celebrations} name={ev.title} />}
          </div>
        </section>

        {/* ── Countdown ── */}
        {isOn(ev, "countdown") && (
          <section className="bg-cream-100 px-6 py-16 sm:py-20" aria-label="Countdown">
            <div className="mx-auto max-w-4xl">
              <p className="flex flex-wrap justify-center gap-x-6 gap-y-1 border-y border-plum-900/15 py-4 text-sm font-medium tracking-[0.18em] text-gold-700 uppercase">
                <span>{copy.countLabel}</span>
                <span>{dateShort}</span>
              </p>
              <div className="mt-8">
                <Countdown target={eventStart(ev)} />
              </div>
            </div>
          </section>
        )}

        {/* ── Story ── */}
        {isOn(ev, "story") && ev.story.length > 0 && (
          <Section id="story" title={copy.storyTitle} tone="white">
            <ol className="relative mx-auto max-w-3xl border-l border-gold-500/40 pl-8">
              {ev.story.map((s, i) => (
                <li key={i} className="relative pb-10 last:pb-0">
                  <span className="absolute top-2 -left-[2.32rem] h-3 w-3 rounded-full bg-gold-500 ring-4 ring-white" aria-hidden="true" />
                  <p className="font-display text-2xl text-gold-700 italic">{s.mark}</p>
                  {s.title && <h3 className="heading-display mt-1 text-2xl text-plum-900">{s.title}</h3>}
                  {s.text && <p className="mt-2 leading-relaxed text-ink/80">{s.text}</p>}
                </li>
              ))}
            </ol>
          </Section>
        )}

        {/* ── A memorable photo ── */}
        {ev.memoryPhoto && (
          <section className="bg-cream-100 px-6 py-20 sm:py-24" aria-label={ev.memoryCaption || "A memorable photo"}>
            <figure className="mx-auto max-w-3xl">
              <div className="relative rotate-[-1.2deg] rounded-[4px] bg-white p-3 pb-16 shadow-[0_30px_60px_-25px_rgba(34,7,27,0.55)] ring-1 ring-plum-900/10 transition hover:rotate-0 sm:p-4 sm:pb-20">
                <div className="relative aspect-[4/3] overflow-hidden bg-cream-200">
                  <EventPhoto src={ev.memoryPhoto} alt={ev.memoryCaption || `A memorable photo from ${ev.title}`} sizes="(min-width: 768px) 720px, 92vw" />
                </div>
                <figcaption className="absolute inset-x-4 bottom-4 text-center font-display text-2xl text-plum-900 italic sm:bottom-6 sm:text-3xl">
                  {ev.memoryCaption || (ev.type === "Burial" ? "Forever in our hearts" : "A moment to remember")}
                </figcaption>
              </div>
            </figure>
          </section>
        )}

        {/* ── Photographs ── */}
        {isOn(ev, "gallery") && ev.gallery.length > 0 && (
          <section className="bg-plum-950 px-6 py-20 text-cream-50 sm:py-24" aria-labelledby="photos-title">
            <div className="mx-auto max-w-6xl">
              <h2 id="photos-title" className="heading-display mb-10 text-center text-4xl text-cream-50 sm:text-5xl">
                Photographs
              </h2>
              <EventGallery photos={ev.gallery} title={ev.title} />
            </div>
          </section>
        )}

        {/* ── People ── */}
        {isOn(ev, "people") &&
          groups.map((g, gi) => {
            const list = ev.people.filter((p) => (p.group || "Family") === g);
            return (
              <Section key={g} id={gi === 0 ? "people" : undefined} title={g} note={ev.notes?.[g] ?? groupNotes[g]} tone={gi % 2 ? "white" : "cream"}>
                <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {list.map((p, i) => (
                    <li key={i} className="rounded-2xl bg-white px-5 py-4 text-center shadow-sm ring-1 ring-plum-900/5">
                      <p className="heading-display text-xl text-plum-900">{p.name}</p>
                      {p.role && <p className="mt-0.5 text-sm text-gold-700">{p.role}</p>}
                    </li>
                  ))}
                </ul>
              </Section>
            );
          })}

        {/* ── Programme & dress code ── */}
        {((isOn(ev, "programme") && ev.programme.length > 0) || (isOn(ev, "dress") && (ev.dressNote || ev.colors.length > 0))) && (
          <section className="bg-white px-6 py-20 sm:py-24">
            <div className="mx-auto grid max-w-6xl gap-14 lg:grid-cols-2">
              {isOn(ev, "programme") && ev.programme.length > 0 && (
                <div>
                  <h2 className="heading-display text-4xl text-plum-900 sm:text-5xl">Programme</h2>
                  <ol className="mt-8 space-y-0">
                    {ev.programme.map((p, i) => (
                      <li key={i} className="grid grid-cols-[5.5rem_1fr] gap-5 border-b border-plum-900/10 py-4 last:border-0">
                        <span className="pt-0.5 text-sm font-semibold text-gold-700 tabular-nums">{p.time}</span>
                        <span className="font-display text-xl text-ink">{p.item}</span>
                      </li>
                    ))}
                  </ol>
                </div>
              )}
              {isOn(ev, "dress") && (ev.dressNote || ev.colors.length > 0) && (
                <div>
                  <h2 className="heading-display text-4xl text-plum-900 sm:text-5xl">Dress code</h2>
                  {ev.dressNote && <p className="mt-6 text-lg leading-relaxed text-ink/80">{ev.dressNote}</p>}
                  {ev.colors.length > 0 && (
                    <ul className="mt-8 flex flex-wrap gap-6">
                      {ev.colors.map((c) => (
                        <li key={c.name + c.hex} className="text-center">
                          <span className="block h-20 w-20 rounded-full shadow-[inset_0_0_0_1px_rgba(42,11,34,0.12),0_10px_24px_-12px_rgba(34,7,27,0.5)]" style={{ background: c.hex }} aria-hidden="true" />
                          <span className="mt-2 block font-display text-lg text-ink">{c.name}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              )}
            </div>
          </section>
        )}

        {/* ── Venue ── */}
        {isOn(ev, "venue") && ev.venue && (
          <Section id="venue" title="Venue" tone="cream">
            <div className="relative mx-auto max-w-xl overflow-hidden rounded-[1.75rem] bg-gradient-to-br from-plum-700 to-plum-950 px-8 py-10 text-center text-cream-50 shadow-[0_22px_44px_-20px_rgba(34,7,27,0.6)]">
              <div className="pointer-events-none absolute inset-2 rounded-[1.4rem] border border-gold-300/30" aria-hidden="true" />
              <p className="text-[0.68rem] font-medium tracking-[0.3em] text-gold-300 uppercase">{dateLabel}</p>
              <h3 className="heading-display mt-3 text-3xl">{ev.venue}</h3>
              {(ev.address || ev.city) && <p className="mt-2 text-cream-50/85">{ev.address || ev.city}</p>}
              <a href={mapUrl(ev)} target="_blank" rel="noopener noreferrer" className="btn-gold mt-7 min-h-11">
                <Navigation className="h-4 w-4" /> Open in Google Maps
              </a>
            </div>
          </Section>
        )}

        {/* ── Games ── */}
        {showGames && (
          <section id="games" className="relative overflow-hidden bg-gradient-to-b from-plum-900 to-plum-950 px-6 py-20 text-cream-50 sm:py-24" aria-labelledby="games-title">
            <div className="relative mx-auto max-w-6xl">
              <div className="mb-10 text-center">
                <p className="eyebrow justify-center text-gold-300">{ev.type === "Burial" ? "In loving memory" : "While you wait"}</p>
                <h2 id="games-title" className="heading-display mt-3 text-4xl sm:text-5xl">{ev.type === "Burial" ? "Piece together a memory" : "Play a game"}</h2>
              </div>
              <Games games={games} photos={galleryUrls} quizTitle={ev.type === "Child naming" ? "How well do you know the family?" : ev.type === "Birthday" ? `How well do you know ${ev.title.split(" ")[0]}?` : "How well do you know us?"} />
            </div>
          </section>
        )}

        {/* ── Give ── */}
        {showGive && <Give ev={ev} />}

        {/* ── Wishes / condolences ── */}
        {showWishes && (
          <Section id="wishes" title={wish.title} note={wish.note} tone="cream">
            <Wishes slug={ev.slug} copy={wish} wishes={ev.wishes} mourning={ev.type === "Burial"} />
          </Section>
        )}

        {/* ── RSVP ── */}
        {showRsvp && (
          <Section id="rsvp" kicker={`${ev.title} · ${dateShort}`} title="Will you be there?" note="Your RSVP gives you an access code for the YIN ushers at the gate." tone="cream">
            <Reveal label="RSVP now" icon="rsvp" anchor="rsvp" tone="light">
              <div className="mx-auto max-w-2xl rounded-[1.75rem] bg-white p-6 shadow-sm ring-1 ring-plum-900/5 sm:p-9">
                <RsvpForm slug={ev.slug} title={ev.title} dateShort={dateShort} hasSides={ev.hasSides} giveWord={ev.type === "Burial" ? "condolence contribution" : "gift"} />
              </div>
            </Reveal>
          </Section>
        )}

        {/* ── Social media ── */}
        {ev.socials.length > 0 && (
          <Section id="follow" title="Follow along" note={ev.type === "Burial" ? "Share your memories and tributes." : "Share your photos and tag us."} tone="white">
            <ul className="flex flex-wrap justify-center gap-3">
              {ev.socials.map((s) => (
                <li key={s.platform + s.handle}>
                  <a href={socialUrl(s)} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-12 items-center gap-3 rounded-full bg-cream-50 py-2 pr-5 pl-2 ring-1 ring-plum-900/10 transition hover:bg-plum-900 hover:text-cream-50 [&:hover_.ico]:bg-gold-300 [&:hover_.ico]:text-plum-950">
                    <span className="ico grid h-9 w-9 place-items-center rounded-full bg-plum-900 text-gold-300 transition">
                      {s.platform === "Hashtag" ? <Hash className="h-4 w-4" /> : <AtSign className="h-4 w-4" />}
                    </span>
                    <span className="text-left leading-tight">
                      <span className="block text-xs text-current opacity-70">{s.platform}</span>
                      <span className="block font-medium">{socialLabel(s)}</span>
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          </Section>
        )}

        {/* ── Contacts ── */}
        {ev.contacts.length > 0 && (
          <Section id="contacts" title="Contact persons" note="Questions about the day? Reach the right person directly." tone="white">
            <ul className="grid gap-4 md:grid-cols-3">
              {ev.contacts.map((c) => (
                <li key={c.name + c.phone} className="flex flex-col rounded-2xl bg-cream-50 p-6 ring-1 ring-plum-900/5">
                  <span className="heading-display text-2xl text-plum-900">{c.name}</span>
                  {c.role && <span className="mt-0.5 text-sm text-ink/70">{c.role}</span>}
                  <div className="mt-5 flex flex-wrap gap-2">
                    <a
                      href={`https://wa.me/${intl(c.phone)}?text=${encodeURIComponent(`Hello ${c.name.split(" ")[0]}, I’m a guest for ${ev.title}.`)}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn-plum min-h-11 px-4"
                    >
                      <WhatsAppIcon className="h-4 w-4" /> WhatsApp
                    </a>
                    <a href={`tel:${c.phone.replace(/\s/g, "")}`} className="inline-flex min-h-11 items-center gap-2 rounded-full border border-plum-900/25 px-4 text-sm font-medium text-plum-900 hover:border-plum-900">
                      <Phone className="h-4 w-4" /> {c.phone}
                    </a>
                  </div>
                </li>
              ))}
            </ul>
          </Section>
        )}
      </main>

      <SiteFooter />
    </>
  );
}

function Section({
  id,
  kicker,
  title,
  note,
  tone,
  children,
}: {
  id?: string;
  kicker?: string;
  title: string;
  note?: string;
  tone: "cream" | "white";
  children: React.ReactNode;
}) {
  const hid = `${id ?? title.toLowerCase().replace(/[^a-z]+/g, "-")}-title`;
  return (
    <section id={id} className={`px-6 py-20 sm:py-24 ${tone === "cream" ? "bg-cream-100" : "bg-white"}`} aria-labelledby={hid}>
      <div className="mx-auto max-w-6xl">
        <div className="mb-10 text-center">
          {kicker && <p className="eyebrow justify-center">{kicker}</p>}
          <h2 id={hid} className="heading-display mt-3 text-4xl text-plum-900 sm:text-5xl">
            {title}
          </h2>
          {note && <p className="mx-auto mt-3 max-w-xl text-ink/75">{note}</p>}
        </div>
        {children}
      </div>
    </section>
  );
}

function Give({ ev }: { ev: EventPage }) {
  const copy = copyFor(ev);
  const showWall = ev.wallMode !== "Hidden";
  const recent = ev.wall.filter((w) => w.status === "confirmed").slice(0, 6);
  return (
    <section id="give" className="relative scroll-mt-20 overflow-hidden bg-plum-950 px-6 py-16 text-cream-50 sm:py-20" aria-labelledby="give-title">
      <Botanical className="pointer-events-none absolute -top-8 -right-20 hidden w-80 text-gold-300/10 lg:block" />
      <div className="relative mx-auto max-w-6xl">
        <div className="mx-auto mb-8 max-w-2xl text-center">
          <h2 id="give-title" className="heading-display text-4xl sm:text-5xl">
            {copy.giveTitle}
          </h2>
          <p className="mt-4 text-cream-50/80">{copy.giveLine}</p>
        </div>

        <Reveal label={ev.type === "Burial" ? copy.giveShort : `Gift ${ev.host}`} icon={ev.type === "Burial" ? "heart" : "gift"} anchor="give" tone="dark">
          <div className="grid gap-8 lg:grid-cols-2">
            <div className="space-y-8">
              <div>
                <h3 className="heading-display text-2xl text-gold-100">1. Send to an account</h3>
                <ul className="mt-5 space-y-3">
                  {ev.accounts.map((a) => (
                    <li key={a.number} className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-cream-50/15 bg-cream-50/[0.06] px-5 py-4">
                      <div>
                        <p className="text-[0.68rem] font-semibold tracking-[0.22em] text-gold-300 uppercase">{a.bank}</p>
                        <p className="heading-display mt-1 text-3xl tracking-wide tabular-nums">{a.number}</p>
                        <p className="text-sm text-cream-50/80">{a.name}</p>
                      </div>
                      <CopyNumber value={a.number} />
                    </li>
                  ))}
                </ul>
              </div>
              <GiveForm slug={ev.slug} host={ev.host} allowAnonymous={ev.allowAnonymous} msgPh={copy.msgPh} />
            </div>

            <div className="rounded-[1.75rem] border border-cream-50/15 bg-cream-50/[0.04] p-6 sm:p-7">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h3 className="heading-display text-3xl">The wall</h3>
                <span className="text-sm text-cream-50/80">
                  <b className="text-gold-300">{formatNaira(ev.raised)}</b> from {ev.givers} people
                </span>
              </div>
              {showWall ? (
                <>
                  <p className="mt-1 text-sm text-cream-50/70">{ev.wallMode === "Names and amounts" ? "Pending gifts show once the host confirms them." : "The host has chosen to show names only."}</p>
                  <p className="mt-6 text-[0.68rem] font-semibold tracking-[0.22em] text-gold-300 uppercase">Recent</p>
                  {recent.length ? (
                    <ul className="mt-3 divide-y divide-cream-50/10">
                      {recent.map((w, i) => (
                        <li key={i} className="flex items-start justify-between gap-4 py-4">
                          <div>
                            <p className="font-medium">{w.who}</p>
                            {w.message && <p className="mt-0.5 text-sm text-cream-50/75">{w.message}</p>}
                          </div>
                          {w.amount !== null && <span className="shrink-0 font-display text-xl text-gold-100">{formatNaira(w.amount)}</span>}
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="mt-3 text-sm text-cream-50/70">No contributions yet.</p>
                  )}
                </>
              ) : (
                <p className="mt-3 text-sm text-cream-50/70">The host has chosen to keep the wall private.</p>
              )}
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
