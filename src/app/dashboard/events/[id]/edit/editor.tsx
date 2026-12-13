"use client";

import { useActionState, useEffect, useId, useRef, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { Check, ExternalLink, ImagePlus, Loader2, Plus, Trash2, X } from "lucide-react";
import { updateEventPage, type EditState } from "@/app/actions/event-page";
import { getBrowserSupabase } from "@/lib/supabase/browser";
import { sectionsByType, titleLabels, type EventType } from "@/lib/event-options";
import { confettiTypes, socialPlatforms, type Games, type QuizItem, type SocialItem, type SocialPlatform } from "@/lib/page-extras";
import { pageCopy, type ColorItem, type ContactItem, type PersonItem, type ProgrammeItem, type StoryItem } from "@/lib/event-page";

export type EditorEvent = {
  id: string;
  slug: string;
  type: EventType;
  title: string;
  subtitle: string;
  host_name: string;
  date: string;
  time: string;
  venue: string;
  city: string;
  address: string;
  intro: string;
  cover: string;
  gallery: string[];
  story: StoryItem[];
  people: PersonItem[];
  programme: ProgrammeItem[];
  dressNote: string;
  colors: ColorItem[];
  contacts: ContactItem[];
  hasSides: boolean;
  sectionsOff: string[];
  memoryPhoto: string;
  memoryCaption: string;
  socials: SocialItem[];
  games: Games;
  confetti: boolean;
};

const noop = () => () => {};

const defaultGroup: Record<EventType, string> = {
  Wedding: "The groomsmen",
  "Child naming": "Godparents",
  Burial: "The children",
  Birthday: "Family",
  Other: "Family",
};

export function PageEditor({ ev, userId }: { ev: EditorEvent; userId: string }) {
  const [state, action, pending] = useActionState(updateEventPage, { status: "idle" } as EditState);
  const [cover, setCover] = useState(ev.cover);
  const [gallery, setGallery] = useState(ev.gallery);
  const [story, setStory] = useState<StoryItem[]>(ev.story);
  const [people, setPeople] = useState<PersonItem[]>(ev.people);
  const [programme, setProgramme] = useState<ProgrammeItem[]>(ev.programme);
  const [colors, setColors] = useState<ColorItem[]>(ev.colors);
  const [contacts, setContacts] = useState<ContactItem[]>(ev.contacts);
  const [slug, setSlug] = useState(ev.slug);
  const [memoryPhoto, setMemoryPhoto] = useState(ev.memoryPhoto);
  const [socials, setSocials] = useState<SocialItem[]>(ev.socials);
  const [games, setGames] = useState<Games>(ev.games);
  const origin = useSyncExternalStore(noop, () => window.location.host, () => "");
  const [uploading, setUploading] = useState<string | null>(null);
  const [uploadError, setUploadError] = useState("");
  const status = useRef<HTMLParagraphElement>(null);
  const copy = pageCopy[ev.type];

  useEffect(() => {
    if (state.status !== "idle") status.current?.focus();
  }, [state]);

  async function upload(files: FileList | null, kind: "cover" | "gallery" | "memory" | "puzzle") {
    setUploadError("");
    const supabase = getBrowserSupabase();
    if (!supabase || !files?.length) return;
    const room = kind === "gallery" ? 12 - gallery.length : 1;
    const picked = Array.from(files).slice(0, Math.max(0, room));
    if (!picked.length) return setUploadError("You can add up to 12 photos.");
    setUploading(kind);
    const urls: string[] = [];
    for (const f of picked) {
      if (!["image/jpeg", "image/png", "image/webp"].includes(f.type)) {
        setUploadError("Photos must be JPG, PNG or WebP.");
        continue;
      }
      if (f.size > 5 * 1024 * 1024) {
        setUploadError("Each photo must be under 5 MB.");
        continue;
      }
      const ext = f.type === "image/png" ? "png" : f.type === "image/webp" ? "webp" : "jpg";
      const path = `${userId}/${ev.id}/${crypto.randomUUID()}.${ext}`;
      const { error } = await supabase.storage.from("event-media").upload(path, f, { contentType: f.type, cacheControl: "31536000" });
      if (error) {
        setUploadError("A photo didn’t upload. Please try again.");
        continue;
      }
      urls.push(supabase.storage.from("event-media").getPublicUrl(path).data.publicUrl);
    }
    if (kind === "cover" && urls[0]) setCover(urls[0]);
    if (kind === "memory" && urls[0]) setMemoryPhoto(urls[0]);
    if (kind === "puzzle" && urls[0]) setGames((g) => ({ ...g, puzzle: true, puzzlePhoto: urls[0] }));
    if (kind === "gallery") setGallery((g) => [...g, ...urls].slice(0, 12));
    setUploading(null);
  }

  return (
    <form action={action} className="mt-8 space-y-6">
      <input type="hidden" name="id" value={ev.id} />
      <input type="hidden" name="cover_url" value={cover} />
      <input type="hidden" name="gallery" value={JSON.stringify(gallery)} />
      <input type="hidden" name="story" value={JSON.stringify(story)} />
      <input type="hidden" name="people" value={JSON.stringify(people)} />
      <input type="hidden" name="programme" value={JSON.stringify(programme)} />
      <input type="hidden" name="colors" value={JSON.stringify(colors)} />
      <input type="hidden" name="contacts" value={JSON.stringify(contacts)} />
      <input type="hidden" name="memory_photo_url" value={memoryPhoto} />
      <input type="hidden" name="socials" value={JSON.stringify(socials)} />
      <input type="hidden" name="games" value={JSON.stringify(games)} />

      <Card title="Your link" note="Share this one link with everyone.">
        <label className="block">
          <span className="sr-only">Your link</span>
          <div className="flex items-stretch overflow-hidden rounded-xl border border-plum-900/15 bg-white focus-within:border-plum-700">
            <span className="flex items-center bg-cream-100 px-3 text-sm text-ink/70">{origin}/e/</span>
            <input name="slug" value={slug} onChange={(e) => setSlug(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, "-"))} required maxLength={60} className="min-h-11 w-full min-w-0 px-3 text-ink outline-none" />
          </div>
        </label>
        <Link href={`/e/${ev.slug}`} target="_blank" className="mt-3 inline-flex min-h-11 items-center gap-2 text-sm font-medium text-gold-700 hover:text-plum-900">
          View page <ExternalLink className="h-4 w-4" />
        </Link>
      </Card>

      <Card title="The details">
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label={titleLabels[ev.type]} className="sm:col-span-2">
            <input name="title" defaultValue={ev.title} required maxLength={120} className="field" />
          </Field>
          <Field label="Line under the name">
            <input name="subtitle" defaultValue={ev.subtitle} maxLength={80} placeholder={ev.type === "Burial" ? "1938 – 2026" : ""} className="field" />
          </Field>
          <Field label="Hosted by">
            <input name="host_name" defaultValue={ev.host_name} maxLength={120} className="field" />
          </Field>
          <Field label="Date">
            <input name="date" type="date" defaultValue={ev.date} required className="field" />
          </Field>
          <Field label="Start time">
            <input name="time" type="time" defaultValue={ev.time} className="field" />
          </Field>
          <Field label="Venue">
            <input name="venue" defaultValue={ev.venue} maxLength={160} className="field" />
          </Field>
          <Field label="City">
            <input name="city" defaultValue={ev.city} maxLength={80} className="field" />
          </Field>
          <Field label="Address" className="sm:col-span-2">
            <input name="address" defaultValue={ev.address} maxLength={200} className="field" />
          </Field>
          <Field label="A short welcome for guests" className="sm:col-span-2">
            <textarea name="intro" defaultValue={ev.intro} rows={3} maxLength={2000} className="field resize-y" />
          </Field>
        </div>
      </Card>

      <Card title="Photos" note={`${copy.coverHint}, then add up to 12 more for the gallery. JPG, PNG or WebP, under 5 MB each.`}>
        <div className="grid gap-6 md:grid-cols-[12rem_1fr]">
          <div>
            <p className="label">Cover</p>
            <div className="relative aspect-[3/4] overflow-hidden rounded-2xl bg-cream-100 ring-1 ring-plum-900/10">
              {cover ? (
                <>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={cover} alt="Cover photo" className="h-full w-full object-cover" />
                  <IconButton label="Remove cover photo" onClick={() => setCover("")} />
                </>
              ) : (
                <UploadTile label="Add cover photo" busy={uploading === "cover"} onFiles={(f) => upload(f, "cover")} />
              )}
            </div>
          </div>
          <div>
            <p className="label">Gallery</p>
            <ul className="grid grid-cols-3 gap-3 sm:grid-cols-4">
              {gallery.map((g, i) => (
                <li key={g} className="relative aspect-square overflow-hidden rounded-xl ring-1 ring-plum-900/10">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={g} alt={`Gallery photo ${i + 1}`} className="h-full w-full object-cover" />
                  <IconButton label={`Remove gallery photo ${i + 1}`} onClick={() => setGallery((x) => x.filter((u) => u !== g))} />
                </li>
              ))}
              {gallery.length < 12 && (
                <li className="relative aspect-square overflow-hidden rounded-xl bg-cream-100 ring-1 ring-plum-900/10">
                  <UploadTile label="Add photos" multiple busy={uploading === "gallery"} onFiles={(f) => upload(f, "gallery")} />
                </li>
              )}
            </ul>
          </div>
        </div>
        {uploadError && (
          <p className="mt-4 text-sm text-red-700" role="alert">
            {uploadError}
          </p>
        )}
      </Card>

      <Card title="A memorable photo" note="One special picture, shown large on its own with a caption. JPG, PNG or WebP, under 5 MB.">
        <div className="grid gap-5 sm:grid-cols-[12rem_1fr] sm:items-start">
          <div className="relative aspect-[4/5] overflow-hidden rounded-2xl bg-cream-100 ring-1 ring-plum-900/10">
            {memoryPhoto ? (
              <>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={memoryPhoto} alt="Memorable photo" className="h-full w-full object-cover" />
                <IconButton label="Remove memorable photo" onClick={() => setMemoryPhoto("")} />
              </>
            ) : (
              <UploadTile label="Add a memorable photo" busy={uploading === "memory"} onFiles={(f) => upload(f, "memory")} />
            )}
          </div>
          <Field label="Caption">
            <input name="memory_caption" defaultValue={ev.memoryCaption} maxLength={200} placeholder={ev.type === "Burial" ? "Forever in our hearts" : "The day it all began"} className="field" />
          </Field>
        </div>
      </Card>

      <Card title={copy.storyTitle} note="Each entry shows as a step on the page, with a year or word beside it.">
        <Rows
          rows={story}
          setRows={setStory}
          blank={{ mark: "", title: "", text: "" }}
          addLabel="Add to the story"
          max={12}
          fields={[
            { key: "mark", label: "Year or word", className: "sm:col-span-1" },
            { key: "title", label: "Title", className: "sm:col-span-2" },
            { key: "text", label: "What happened", className: "sm:col-span-3", textarea: true },
          ]}
        />
      </Card>

      <Card title="People" note="Groomsmen, bridal train, godparents or family. People with the same group show together.">
        <Rows
          rows={people}
          setRows={setPeople}
          blank={{ group: people.at(-1)?.group || defaultGroup[ev.type], name: "", role: "" }}
          addLabel="Add a person"
          max={60}
          fields={[
            { key: "group", label: "Group" },
            { key: "name", label: "Name" },
            { key: "role", label: "Role" },
          ]}
        />
      </Card>

      <Card title="Programme">
        <Rows
          rows={programme}
          setRows={setProgramme}
          blank={{ time: "", item: "" }}
          addLabel="Add to the programme"
          max={30}
          fields={[
            { key: "time", label: "Time", className: "sm:col-span-1" },
            { key: "item", label: "What happens", className: "sm:col-span-2" },
          ]}
        />
      </Card>

      <Card title="Dress code">
        <Field label="Note for guests">
          <textarea name="dress_note" defaultValue={ev.dressNote} rows={2} maxLength={500} className="field resize-y" />
        </Field>
        <p className="label mt-5">Colours</p>
        <ul className="flex flex-wrap gap-3">
          {colors.map((c, i) => (
            <li key={i} className="flex items-center gap-2 rounded-full bg-cream-100 py-1 pr-1 pl-1.5 ring-1 ring-plum-900/10">
              <input type="color" value={c.hex} onChange={(e) => setColors((x) => x.map((y, j) => (j === i ? { ...y, hex: e.target.value } : y)))} aria-label={`Colour ${i + 1}`} className="h-9 w-9 cursor-pointer rounded-full border-0 bg-transparent" />
              <input value={c.name} onChange={(e) => setColors((x) => x.map((y, j) => (j === i ? { ...y, name: e.target.value } : y)))} aria-label={`Colour ${i + 1} name`} placeholder="Name" maxLength={30} className="min-h-9 w-24 bg-transparent text-sm outline-none" />
              <button type="button" onClick={() => setColors((x) => x.filter((_, j) => j !== i))} aria-label={`Remove colour ${i + 1}`} className="grid h-9 w-9 place-items-center rounded-full text-ink/60 hover:bg-white hover:text-red-700">
                <X className="h-4 w-4" />
              </button>
            </li>
          ))}
          {colors.length < 6 && (
            <li>
              <button type="button" onClick={() => setColors((x) => [...x, { name: "", hex: "#d4a64a" }])} className="inline-flex min-h-11 items-center gap-1.5 rounded-full border border-dashed border-plum-900/30 px-4 text-sm text-plum-900 hover:border-plum-900">
                <Plus className="h-4 w-4" /> Add a colour
              </button>
            </li>
          )}
        </ul>
      </Card>

      <Card title="Contact persons" note="Questions about the day? Reach the right person directly.">
        <Rows
          rows={contacts}
          setRows={setContacts}
          blank={{ name: "", role: "", phone: "" }}
          addLabel="Add a contact"
          max={6}
          fields={[
            { key: "name", label: "Name" },
            { key: "role", label: "Role" },
            { key: "phone", label: "Phone", type: "tel" },
          ]}
        />
      </Card>

      <Card title="Social media" note="Add your handles or an event hashtag so guests can follow along and tag you.">
        <SocialRows rows={socials} setRows={setSocials} />
      </Card>

      <GamesCard
        puzzleOnly={ev.type === "Burial"}
        games={games}
        setGames={setGames}
        photos={[cover, memoryPhoto, ...gallery].filter(Boolean)}
        galleryCount={gallery.length}
        uploading={uploading === "puzzle"}
        onUpload={(f) => upload(f, "puzzle")}
      />

      <Card title="Your page sections" note="Tap to switch a section off or on.">
        <div className="flex flex-wrap gap-2">
          {sectionsByType[ev.type].map((s) => (
            <label key={s} className="cursor-pointer">
              <input type="checkbox" name="sections" value={s} defaultChecked={!ev.sectionsOff.includes(s)} className="peer sr-only" />
              <Chip>{s}</Chip>
            </label>
          ))}
        </div>
        {ev.type === "Wedding" && (
          <label className="mt-5 flex min-h-11 items-center gap-3 text-sm text-ink">
            <input type="checkbox" name="has_sides" defaultChecked={ev.hasSides} className="h-5 w-5 accent-plum-800" />
            Ask guests: You’re a guest of the bride, the groom or both
          </label>
        )}
        {confettiTypes.includes(ev.type) && (
          <label className="mt-3 flex min-h-11 items-center gap-3 text-sm text-ink">
            <input type="checkbox" name="confetti" defaultChecked={ev.confetti} className="h-5 w-5 accent-plum-800" />
            Confetti when guests open the page
          </label>
        )}
      </Card>

      <div className="sticky bottom-4 z-10 flex flex-wrap items-center gap-4 rounded-2xl bg-white/90 p-4 shadow-lg ring-1 ring-plum-900/10 backdrop-blur">
        <button type="submit" disabled={pending || !!uploading} className="btn-gold min-h-11 disabled:opacity-60">
          {pending && <Loader2 className="h-4 w-4 animate-spin" />}
          Save changes
        </button>
        <p ref={status} tabIndex={-1} aria-live="polite" className={`text-sm outline-none ${state.status === "error" ? "text-red-700" : "text-ink/75"}`}>
          {state.status === "saved" && (
            <>
              Saved.{" "}
              <Link href={`/e/${state.slug}`} target="_blank" className="font-medium text-gold-700 underline-offset-4 hover:underline">
                View page
              </Link>
            </>
          )}
          {state.status === "error" && state.message}
        </p>
      </div>
    </form>
  );
}

type FieldDef<T> = { key: keyof T & string; label: string; className?: string; textarea?: boolean; type?: string };

function Rows<T extends Record<string, string>>({
  rows,
  setRows,
  blank,
  fields,
  addLabel,
  max,
}: {
  rows: T[];
  setRows: (fn: (r: T[]) => T[]) => void;
  blank: T;
  fields: FieldDef<T>[];
  addLabel: string;
  max: number;
}) {
  const uid = useId();
  return (
    <div className="space-y-4">
      {rows.map((row, i) => (
        <div key={i} className="flex items-start gap-3 rounded-2xl bg-cream-50 p-4 ring-1 ring-plum-900/5">
          <div className="grid flex-1 gap-3 sm:grid-cols-3">
            {fields.map((f) => {
              const id = `${uid}-${i}-${f.key}`;
              const set = (v: string) => setRows((r) => r.map((x, j) => (j === i ? { ...x, [f.key]: v } : x)));
              return (
                <div key={f.key} className={f.className}>
                  <label htmlFor={id} className="mb-1 block text-xs font-medium text-ink/70">
                    {f.label}
                  </label>
                  {f.textarea ? (
                    <textarea id={id} value={row[f.key]} onChange={(e) => set(e.target.value)} rows={2} maxLength={600} className="field resize-y" />
                  ) : (
                    <input id={id} type={f.type ?? "text"} value={row[f.key]} onChange={(e) => set(e.target.value)} maxLength={200} className="field" />
                  )}
                </div>
              );
            })}
          </div>
          <button type="button" onClick={() => setRows((r) => r.filter((_, j) => j !== i))} aria-label={`Remove row ${i + 1}`} className="mt-5 grid h-11 w-11 shrink-0 place-items-center rounded-full text-ink/60 hover:bg-white hover:text-red-700">
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      ))}
      {rows.length < max && (
        <button type="button" onClick={() => setRows((r) => [...r, { ...blank }])} className="inline-flex min-h-11 items-center gap-1.5 text-sm font-medium text-gold-700 hover:text-plum-900">
          <Plus className="h-4 w-4" /> {addLabel}
        </button>
      )}
    </div>
  );
}

function UploadTile({ label, busy, multiple, onFiles }: { label: string; busy: boolean; multiple?: boolean; onFiles: (f: FileList | null) => void }) {
  return (
    <label className="absolute inset-0 grid cursor-pointer place-items-center text-center text-sm text-plum-900 transition hover:bg-cream-200 focus-within:ring-3 focus-within:ring-gold-300">
      <input type="file" accept="image/jpeg,image/png,image/webp" multiple={multiple} disabled={busy} onChange={(e) => { onFiles(e.target.files); e.target.value = ""; }} className="sr-only" />
      <span className="flex flex-col items-center gap-2 px-2">
        {busy ? <Loader2 className="h-6 w-6 animate-spin" /> : <ImagePlus className="h-6 w-6" />}
        {label}
      </span>
    </label>
  );
}

function IconButton({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} aria-label={label} className="absolute top-1.5 right-1.5 grid h-9 w-9 place-items-center rounded-full bg-plum-950/70 text-cream-50 hover:bg-plum-950">
      <X className="h-4 w-4" />
    </button>
  );
}

function Card({ title, note, children }: { title: string; note?: string; children: React.ReactNode }) {
  return (
    <section className="rounded-[1.75rem] bg-white p-6 shadow-sm ring-1 ring-plum-900/5 sm:p-8">
      <h2 className="heading-display text-2xl text-plum-900">{title}</h2>
      {note && <p className="mt-1 text-sm text-ink/70">{note}</p>}
      <div className="mt-5">{children}</div>
    </section>
  );
}

function Chip({ children }: { children: React.ReactNode }) {
  return (
    <span className="inline-flex min-h-11 items-center rounded-full border border-plum-900/25 px-4 text-sm text-plum-900 transition peer-checked:border-plum-900 peer-checked:bg-plum-900 peer-checked:text-cream-50 peer-focus-visible:ring-3 peer-focus-visible:ring-gold-300">
      {children}
    </span>
  );
}

function Field({ label, className = "", children }: { label: string; className?: string; children: React.ReactNode }) {
  return (
    <label className={`block ${className}`}>
      <span className="label">{label}</span>
      {children}
    </label>
  );
}

function SocialRows({ rows, setRows }: { rows: SocialItem[]; setRows: (fn: (r: SocialItem[]) => SocialItem[]) => void }) {
  const uid = useId();
  const set = (i: number, patch: Partial<SocialItem>) => setRows((r) => r.map((x, j) => (j === i ? { ...x, ...patch } : x)));
  return (
    <div className="space-y-3">
      {rows.map((row, i) => (
        <div key={i} className="flex flex-wrap items-end gap-3 rounded-2xl bg-cream-50 p-4 ring-1 ring-plum-900/5">
          <div className="w-40">
            <label htmlFor={`${uid}-${i}-p`} className="mb-1 block text-xs font-medium text-ink/70">Where</label>
            <select id={`${uid}-${i}-p`} value={row.platform} onChange={(e) => set(i, { platform: e.target.value as SocialPlatform })} className="field">
              {socialPlatforms.map((p) => <option key={p}>{p}</option>)}
            </select>
          </div>
          <div className="min-w-48 flex-1">
            <label htmlFor={`${uid}-${i}-h`} className="mb-1 block text-xs font-medium text-ink/70">{row.platform === "Hashtag" ? "Hashtag" : "Handle"}</label>
            <div className="relative">
              <span className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-ink/60">{row.platform === "Hashtag" ? "#" : "@"}</span>
              <input id={`${uid}-${i}-h`} value={row.handle} onChange={(e) => set(i, { handle: e.target.value })} maxLength={100} placeholder={row.platform === "Hashtag" ? "AdaAndTunde2027" : "yourname"} className="field pl-8" />
            </div>
          </div>
          <button type="button" onClick={() => setRows((r) => r.filter((_, j) => j !== i))} aria-label={`Remove ${row.platform}`} className="grid h-11 w-11 place-items-center rounded-full text-ink/60 hover:bg-white hover:text-red-700">
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      ))}
      {rows.length < 8 && (
        <button type="button" onClick={() => setRows((r) => [...r, { platform: (socialPlatforms.find((p) => !r.some((x) => x.platform === p)) ?? "Instagram") as SocialPlatform, handle: "" }])} className="inline-flex min-h-11 items-center gap-1.5 text-sm font-medium text-gold-700 hover:text-plum-900">
          <Plus className="h-4 w-4" /> Add a handle
        </button>
      )}
    </div>
  );
}

function GamesCard({
  puzzleOnly,
  games,
  setGames,
  photos,
  galleryCount,
  uploading,
  onUpload,
}: {
  puzzleOnly: boolean;
  games: Games;
  setGames: (fn: (g: Games) => Games) => void;
  photos: string[];
  galleryCount: number;
  uploading: boolean;
  onUpload: (f: FileList | null) => void;
}) {
  const uid = useId();
  const setQuiz = (fn: (q: QuizItem[]) => QuizItem[]) => setGames((g) => ({ ...g, quiz: fn(g.quiz) }));
  const choices = [...new Set([games.puzzlePhoto, ...photos].filter(Boolean))].slice(0, 15);
  return (
    <Card title={puzzleOnly ? "Photo puzzle" : "Games"} note={puzzleOnly ? "Guests piece a cherished picture back together, a quiet way to spend a moment with the memory." : "Give guests something fun to play on your page. Turn on as many as you like."}>
      <div className="space-y-6">
        <div className="rounded-2xl bg-cream-50 p-5 ring-1 ring-plum-900/5">
          <label className="flex min-h-11 items-center gap-3 font-medium text-plum-900">
            <input type="checkbox" checked={games.puzzle} onChange={(e) => setGames((g) => ({ ...g, puzzle: e.target.checked }))} className="h-5 w-5 accent-plum-800" />
            Photo puzzle
          </label>
          <p className="text-sm text-ink/70">We shuffle one of your pictures into tiles. Guests slide them back into place.</p>
          {games.puzzle && (
            <fieldset className="mt-4">
              <legend className="label">Choose the picture</legend>
              <ul className="flex flex-wrap gap-3">
                {choices.map((u, i) => (
                  <li key={u}>
                    <button type="button" onClick={() => setGames((g) => ({ ...g, puzzlePhoto: u }))} aria-pressed={games.puzzlePhoto === u} aria-label={`Use photo ${i + 1}`} className={`relative block h-20 w-20 overflow-hidden rounded-xl ring-2 ${games.puzzlePhoto === u ? "ring-gold-500" : "ring-transparent hover:ring-plum-900/30"}`}>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={u} alt="" className="h-full w-full object-cover" />
                      {games.puzzlePhoto === u && <span className="absolute top-1 right-1 grid h-6 w-6 place-items-center rounded-full bg-gold-500 text-plum-950"><Check className="h-4 w-4" /></span>}
                    </button>
                  </li>
                ))}
                <li className="relative h-20 w-20 overflow-hidden rounded-xl bg-white ring-1 ring-plum-900/10">
                  <UploadTile label="Upload" busy={uploading} onFiles={onUpload} />
                </li>
              </ul>
              {!games.puzzlePhoto && <p className="mt-2 text-sm text-gold-700">Pick a picture so the puzzle shows on your page.</p>}
            </fieldset>
          )}
        </div>

        {!puzzleOnly && (
          <>
        <div className="rounded-2xl bg-cream-50 p-5 ring-1 ring-plum-900/5">
          <label className="flex min-h-11 items-center gap-3 font-medium text-plum-900">
            <input type="checkbox" checked={games.memory} onChange={(e) => setGames((g) => ({ ...g, memory: e.target.checked }))} className="h-5 w-5 accent-plum-800" />
            Memory match
          </label>
          <p className="text-sm text-ink/70">Guests flip cards to find matching pairs of your gallery photos.</p>
          {games.memory && galleryCount < 3 && <p className="mt-2 text-sm text-gold-700">Add at least 3 gallery photos so this game shows on your page.</p>}
        </div>

        <div className="rounded-2xl bg-cream-50 p-5 ring-1 ring-plum-900/5">
          <p className="font-medium text-plum-900">How well do you know us?</p>
          <p className="text-sm text-ink/70">Write a few questions with the right answer. Guests see their score at the end.</p>
          <div className="mt-4 space-y-4">
            {games.quiz.map((item, i) => (
              <fieldset key={i} className="rounded-xl bg-white p-4 ring-1 ring-plum-900/10">
                <div className="flex items-start gap-3">
                  <div className="flex-1">
                    <label htmlFor={`${uid}-q${i}`} className="mb-1 block text-xs font-medium text-ink/70">Question {i + 1}</label>
                    <input id={`${uid}-q${i}`} value={item.q} onChange={(e) => setQuiz((q) => q.map((x, j) => (j === i ? { ...x, q: e.target.value } : x)))} maxLength={200} placeholder="Where did we first meet?" className="field" />
                  </div>
                  <button type="button" onClick={() => setQuiz((q) => q.filter((_, j) => j !== i))} aria-label={`Remove question ${i + 1}`} className="mt-5 grid h-11 w-11 shrink-0 place-items-center rounded-full text-ink/60 hover:bg-cream-50 hover:text-red-700">
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
                <legend className="sr-only">Answers for question {i + 1}</legend>
                <p className="mt-3 mb-1 text-xs font-medium text-ink/70">Answers: tick the right one</p>
                <div className="grid gap-2 sm:grid-cols-2">
                  {[0, 1, 2, 3].map((k) => (
                    <div key={k} className="flex items-center gap-2">
                      <input type="radio" name={`${uid}-a${i}`} checked={item.answer === k} onChange={() => setQuiz((q) => q.map((x, j) => (j === i ? { ...x, answer: k } : x)))} aria-label={`Answer ${k + 1} is right`} className="h-5 w-5 shrink-0 accent-plum-800" />
                      <input value={item.options[k] ?? ""} onChange={(e) => setQuiz((q) => q.map((x, j) => (j === i ? { ...x, options: [0, 1, 2, 3].map((n) => (n === k ? e.target.value : x.options[n] ?? "")) } : x)))} maxLength={100} placeholder={k < 2 ? `Answer ${k + 1}` : `Answer ${k + 1} (optional)`} aria-label={`Answer ${k + 1}`} className="field" />
                    </div>
                  ))}
                </div>
              </fieldset>
            ))}
            {games.quiz.length < 10 && (
              <button type="button" onClick={() => setQuiz((q) => [...q, { q: "", options: ["", "", "", ""], answer: 0 }])} className="inline-flex min-h-11 items-center gap-1.5 text-sm font-medium text-gold-700 hover:text-plum-900">
                <Plus className="h-4 w-4" /> Add a question
              </button>
            )}
          </div>
        </div>
          </>
        )}
      </div>
    </Card>
  );
}
