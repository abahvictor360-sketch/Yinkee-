"use client";

import { useActionState, useState } from "react";
import { Loader2 } from "lucide-react";
import { createEvent, type CreateState } from "@/app/actions/dashboard";
import {
  anonOptions,
  eventTypes,
  listingOptions,
  sectionsByType,
  titleLabels,
  wallOptions,
  type EventType,
} from "@/lib/event-options";

const initial: CreateState = { status: "idle" };

export function CreateForm() {
  const [state, action, pending] = useActionState(createEvent, initial);
  const [type, setType] = useState<EventType>("Wedding");
  const [second, setSecond] = useState(false);

  return (
    <form action={action} className="mt-8 space-y-6" noValidate>
      <Card title="What are you planning?" note="We will set up the right sections for you. You can change any of them later.">
        <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Event type">
          {eventTypes.map((t) => (
            <label key={t} className="cursor-pointer">
              <input type="radio" name="type" value={t} checked={type === t} onChange={() => setType(t)} className="peer sr-only" />
              <Chip>{t}</Chip>
            </label>
          ))}
        </div>
      </Card>

      <Card title="The details">
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label={titleLabels[type]} className="sm:col-span-2">
            <input name="title" required className="field" />
          </Field>
          <Field label="Date">
            <input name="date" type="date" required className="field" />
          </Field>
          <Field label="Start time">
            <input name="time" type="time" className="field" />
          </Field>
          <Field label="Venue">
            <input name="venue" className="field" />
          </Field>
          <Field label="City">
            <input name="city" className="field" />
          </Field>
          <Field label="A short welcome for guests" className="sm:col-span-2">
            <textarea name="intro" rows={3} className="field resize-y" />
          </Field>
        </div>
      </Card>

      <Card title="Your page sections" note="Tap to switch a section off or on. Photos, names and the programme are added from your dashboard.">
        <div key={type} className="flex flex-wrap gap-2">
          {sectionsByType[type].map((s) => (
            <label key={s} className="cursor-pointer">
              <input type="checkbox" name="sections" value={s} defaultChecked className="peer sr-only" />
              <Chip>{s}</Chip>
            </label>
          ))}
        </div>
      </Card>

      <Card title="Where should contributions go?" note="Guests send money straight to these accounts. YIN never holds the funds.">
        <Account n={1} label="Bank" />
        {second && <Account n={2} label="Second bank" />}
        <button type="button" onClick={() => setSecond((v) => !v)} className="mt-4 min-h-11 text-sm font-medium text-gold-700 hover:text-plum-900">
          {second ? "Remove second account" : "+ Add a second account"}
        </button>
      </Card>

      <Card title="Who can see it?">
        <div className="grid gap-6 md:grid-cols-3">
          <Choice label="Listing" name="listing" options={listingOptions.map((o) => ({ v: o.v, l: o.l }))} />
          <Choice label="Contribution wall" name="wall" options={wallOptions.map((o) => ({ v: o, l: o }))} />
          <Choice label="Anonymous contributions" name="anon" options={anonOptions.map((o) => ({ v: o, l: o }))} />
        </div>
      </Card>

      {state.status === "error" && (
        <p key={state.attempt} className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-800" role="alert">
          {state.message}
        </p>
      )}

      <button type="submit" disabled={pending} className="btn-gold disabled:opacity-60">
        {pending && <Loader2 className="h-4 w-4 animate-spin" />}
        Publish my page
      </button>
    </form>
  );
}

function Card({ title, note, children }: { title: string; note?: string; children: React.ReactNode }) {
  return (
    <fieldset className="rounded-[1.75rem] bg-white p-6 shadow-sm ring-1 ring-plum-900/5 sm:p-8">
      <legend className="sr-only">{title}</legend>
      <h2 className="heading-display text-2xl text-plum-900" aria-hidden="true">{title}</h2>
      {note && <p className="mt-1 mb-5 text-sm text-ink/70">{note}</p>}
      <div className={note ? "" : "mt-5"}>{children}</div>
    </fieldset>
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

function Account({ n, label }: { n: 1 | 2; label: string }) {
  return (
    <div className={`grid gap-5 sm:grid-cols-3 ${n === 2 ? "mt-5 border-t border-plum-900/10 pt-5" : ""}`}>
      <Field label={label}><input name={`bank${n}`} className="field" /></Field>
      <Field label="Account name"><input name={`name${n}`} className="field" /></Field>
      <Field label="Account number"><input name={`num${n}`} inputMode="numeric" maxLength={10} className="field" /></Field>
    </div>
  );
}

function Choice({ label, name, options }: { label: string; name: string; options: { v: string; l: string }[] }) {
  return (
    <div role="radiogroup" aria-label={label}>
      <p className="label">{label}</p>
      <div className="flex flex-col gap-2">
        {options.map((o, i) => (
          <label key={o.v} className="cursor-pointer">
            <input type="radio" name={name} value={o.v} defaultChecked={i === 0} className="peer sr-only" />
            <Chip>{o.l}</Chip>
          </label>
        ))}
      </div>
    </div>
  );
}
