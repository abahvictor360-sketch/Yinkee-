"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { Baby, Cake, Flower2, Heart, Loader2, Star, type LucideIcon } from "lucide-react";
import { createEvent, type CreateState } from "@/app/actions/dashboard";
import { anonOptions, listingOptions, sectionsByType, titleLabels, wallOptions, type EventType } from "@/lib/event-options";

const initial: CreateState = { status: "idle" };
const steps = ["Type", "Details", "Sections", "Accounts", "Privacy"] as const;

// Tiles and placeholders, word for word from the prototype.
const tiles: { type: EventType; Icon: LucideIcon; hint: string }[] = [
  { type: "Wedding", Icon: Heart, hint: "Love story, bridal train, registry" },
  { type: "Child naming", Icon: Baby, hint: "Names and meanings, godparents" },
  { type: "Burial", Icon: Flower2, hint: "Life story, condolences" },
  { type: "Birthday", Icon: Cake, hint: "Wish list, guest chat" },
  { type: "Other", Icon: Star, hint: "Thanksgiving, house warming, anything" },
];
const placeholders: Record<EventType, { title: string; intro: string }> = {
  Wedding: { title: "Raph & Blessing", intro: "How you met, and why you want everyone there" },
  "Child naming": { title: "Baby Adaeze Okeke", intro: "A few words welcoming guests" },
  Burial: { title: "Pa Emmanuel Adebayo Ojo", intro: "A short announcement from the family" },
  Birthday: { title: "Tolu at 40", intro: "A few words for your guests" },
  Other: { title: "Our house warming", intro: "A few words for your guests" },
};

export function CreateForm() {
  const [state, action, pending] = useActionState(createEvent, initial);
  const [step, setStep] = useState(0);
  const [type, setType] = useState<EventType>("Wedding");
  const [second, setSecond] = useState(false);
  const [slug, setSlug] = useState("");
  const [stepError, setStepError] = useState("");
  const form = useRef<HTMLFormElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    heading.current?.focus({ preventScroll: true });
    window.scrollTo({ top: 0 });
  }, [step]);

  /** Checks the current step's fields before moving on. Returns a message, or "" if fine. */
  function check(): string {
    const f = form.current;
    if (!f) return "";
    const val = (n: string) => ((f.elements.namedItem(n) as HTMLInputElement | null)?.value ?? "").trim();
    if (step === 1) {
      if (val("title").length < 2) return `Enter the ${titleLabels[type].toLowerCase()}.`;
      if (!val("date")) return "Choose the date.";
    }
    if (step === 3) {
      for (const n of second ? [1, 2] : [1]) {
        const any = val(`bank${n}`) || val(`name${n}`) || val(`num${n}`);
        if (any && (!val(`bank${n}`) || val(`name${n}`).length < 2 || !/^\d{10}$/.test(val(`num${n}`).replace(/\s/g, "")))) {
          return `Check account ${n}: bank, account name and a 10-digit account number are all needed.`;
        }
      }
    }
    return "";
  }

  function next() {
    const msg = check();
    setStepError(msg);
    if (!msg) setStep((s) => Math.min(s + 1, steps.length - 1));
  }

  const ph = placeholders[type];
  const last = step === steps.length - 1;

  return (
    <form
      ref={form}
      action={action}
      noValidate
      className="mt-8"
      onKeyDown={(e) => {
        // Enter moves to the next step instead of publishing early.
        if (e.key === "Enter" && !last && (e.target as HTMLElement).tagName === "INPUT") {
          e.preventDefault();
          next();
        }
      }}
    >
      <ol className="flex flex-wrap gap-2" aria-label="Steps">
        {steps.map((s, i) => (
          <li key={s}>
            <button
              type="button"
              onClick={() => i < step && setStep(i)}
              disabled={i > step}
              aria-current={i === step ? "step" : undefined}
              className={`inline-flex min-h-11 items-center rounded-full px-4 text-sm transition ${
                i === step ? "bg-plum-900 text-cream-50" : i < step ? "bg-gold-100 text-plum-900 hover:bg-gold-300" : "bg-white text-ink/60 ring-1 ring-plum-900/10"
              }`}
            >
              {i + 1}. {s}
            </button>
          </li>
        ))}
      </ol>

      {/* Step 1: type */}
      <Step show={step === 0} title="What are you planning?" note="We will set up the right sections for you. You can change any of them later." heading={step === 0 ? heading : undefined}>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3" role="radiogroup" aria-label="Event type">
          {tiles.map(({ type: t, Icon, hint }) => (
            <label key={t} className="group cursor-pointer">
              <input
                type="radio"
                name="type"
                value={t}
                checked={type === t}
                onChange={() => setType(t)}
                onClick={() => {
                  setType(t);
                  setStep(1);
                }}
                className="peer sr-only"
              />
              <span className="flex h-full flex-col rounded-[1.5rem] bg-white p-6 ring-1 ring-plum-900/10 transition group-hover:-translate-y-0.5 group-hover:shadow-lg peer-checked:ring-2 peer-checked:ring-plum-800 peer-focus-visible:ring-3 peer-focus-visible:ring-gold-300">
                <span className="grid h-12 w-12 place-items-center rounded-full bg-gold-100 text-plum-800">
                  <Icon className="h-6 w-6" />
                </span>
                <span className="heading-display mt-4 text-2xl text-plum-900">{t}</span>
                <span className="mt-1 text-sm text-ink/70">{hint}</span>
              </span>
            </label>
          ))}
        </div>
      </Step>

      {/* Step 2: details */}
      <Step show={step === 1} title="The details" heading={step === 1 ? heading : undefined}>
        <div className="grid gap-5 rounded-[1.75rem] bg-white p-6 shadow-sm ring-1 ring-plum-900/5 sm:grid-cols-2 sm:p-8">
          <Field label={titleLabels[type]} className="sm:col-span-2">
            <input name="title" required maxLength={120} placeholder={ph.title} className="field" />
          </Field>
          <Field label="Date">
            <input name="date" type="date" required className="field" />
          </Field>
          <Field label="Start time">
            <input name="time" type="time" className="field" />
          </Field>
          <Field label="Venue">
            <input name="venue" maxLength={160} placeholder="Venue name" className="field" />
          </Field>
          <Field label="City">
            <input name="city" maxLength={80} placeholder="Lagos" className="field" />
          </Field>
          <Field label="A short welcome for guests" className="sm:col-span-2">
            <textarea name="intro" rows={3} maxLength={2000} placeholder={ph.intro} className="field resize-y" />
          </Field>
          <Field label="Hosted by">
            <input name="host_name" maxLength={120} className="field" />
          </Field>
          <Field label="Your link">
            <div className="flex items-stretch overflow-hidden rounded-xl border border-plum-900/15 bg-white focus-within:border-plum-700">
              <span className="flex items-center bg-cream-100 px-3 text-sm text-ink/70">/e/</span>
              <input
                name="slug"
                maxLength={60}
                value={slug}
                onChange={(e) => setSlug(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, "-"))}
                placeholder="made from the name if left empty"
                className="min-h-11 w-full min-w-0 px-3 text-ink outline-none placeholder:text-ink/60"
              />
            </div>
          </Field>
        </div>
      </Step>

      {/* Step 3: sections */}
      <Step show={step === 2} title="Your page sections" note="Tap to switch a section off or on. Photos, names and the programme are added from your dashboard." heading={step === 2 ? heading : undefined}>
        <div key={type} className="flex flex-wrap gap-2">
          {sectionsByType[type].map((s) => (
            <label key={s} className="cursor-pointer">
              <input type="checkbox" name="sections" value={s} defaultChecked className="peer sr-only" />
              <Chip>{s}</Chip>
            </label>
          ))}
        </div>
      </Step>

      {/* Step 4: accounts */}
      <Step show={step === 3} title="Where should contributions go?" note="Guests send money straight to these accounts. YIN never holds the funds." heading={step === 3 ? heading : undefined}>
        <div className="rounded-[1.75rem] bg-white p-6 shadow-sm ring-1 ring-plum-900/5 sm:p-8">
          <Account n={1} label="Bank" />
          {second && <Account n={2} label="Second bank" />}
          <button type="button" onClick={() => setSecond((v) => !v)} className="mt-4 min-h-11 text-sm font-medium text-gold-700 hover:text-plum-900">
            {second ? "Remove second account" : "+ Add a second account"}
          </button>
        </div>
      </Step>

      {/* Step 5: privacy */}
      <Step show={step === 4} title="Who can see it?" heading={step === 4 ? heading : undefined}>
        <div className="space-y-6 rounded-[1.75rem] bg-white p-6 shadow-sm ring-1 ring-plum-900/5 sm:p-8">
          <Choice label="Listing" name="listing" options={listingOptions.map((o) => ({ v: o.v, l: o.l }))} />
          <Choice label="Contribution wall" name="wall" options={wallOptions.map((o) => ({ v: o, l: o }))} />
          <Choice label="Anonymous contributions" name="anon" options={anonOptions.map((o) => ({ v: o, l: o }))} />
        </div>
      </Step>

      {(stepError || state.status === "error") && (
        <p key={stepError || (state.status === "error" ? state.attempt : 0)} className="mt-6 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-800" role="alert">
          {stepError || (state.status === "error" ? state.message : "")}
        </p>
      )}

      {step > 0 && (
        <div className="mt-8 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => {
              setStepError("");
              setStep((s) => s - 1);
            }}
            className="inline-flex min-h-11 items-center rounded-full border border-plum-900/25 px-6 text-sm font-medium text-plum-900 hover:border-plum-900"
          >
            Back
          </button>
          {last ? (
            <button type="submit" disabled={pending} className="btn-gold min-h-11 disabled:opacity-60">
              {pending && <Loader2 className="h-4 w-4 animate-spin" />}
              Publish my page
            </button>
          ) : (
            <button type="button" onClick={next} className="btn-plum min-h-11">
              Continue
            </button>
          )}
        </div>
      )}
      {step === 0 && (
        <div className="mt-8">
          <button type="button" onClick={next} className="btn-plum min-h-11">
            Continue
          </button>
        </div>
      )}
    </form>
  );
}

function Step({ show, title, note, heading, children }: { show: boolean; title: string; note?: string; heading?: React.Ref<HTMLHeadingElement>; children: React.ReactNode }) {
  // Hidden steps stay mounted so every field is sent when the page is published.
  return (
    <section hidden={!show} className="mt-8">
      <h2 ref={heading} tabIndex={-1} className="heading-display text-4xl text-plum-900 outline-none sm:text-5xl">
        {title}
      </h2>
      {note && <p className="mt-2 max-w-2xl text-ink/70">{note}</p>}
      <div className="mt-6">{children}</div>
    </section>
  );
}

function Chip({ children }: { children: React.ReactNode }) {
  return (
    <span className="inline-flex min-h-11 items-center rounded-full border border-plum-900/25 bg-white px-4 text-sm text-plum-900 transition peer-checked:border-plum-900 peer-checked:bg-plum-900 peer-checked:text-cream-50 peer-focus-visible:ring-3 peer-focus-visible:ring-gold-300">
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

function Account({ n, label }: { n: 1 | 2; label: string }) {
  return (
    <div className={`grid gap-5 sm:grid-cols-3 ${n === 2 ? "mt-5 border-t border-plum-900/10 pt-5" : ""}`}>
      <Field label={label}>
        <input name={`bank${n}`} placeholder="GTBank" className="field" />
      </Field>
      <Field label="Account name">
        <input name={`name${n}`} placeholder="As it appears at the bank" className="field" />
      </Field>
      <Field label="Account number">
        <input name={`num${n}`} inputMode="numeric" maxLength={10} placeholder="10 digits" className="field" />
      </Field>
    </div>
  );
}

function Choice({ label, name, options }: { label: string; name: string; options: { v: string; l: string }[] }) {
  return (
    <fieldset>
      <legend className="label">{label}</legend>
      <div className="flex flex-wrap gap-2">
        {options.map((o, i) => (
          <label key={o.v} className="cursor-pointer">
            <input type="radio" name={name} value={o.v} defaultChecked={i === 0} className="peer sr-only" />
            <Chip>{o.l}</Chip>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
