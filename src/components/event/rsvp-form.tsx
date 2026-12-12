"use client";

import { useActionState, useEffect, useRef } from "react";
import { Loader2 } from "lucide-react";
import { submitRsvp, type RsvpState } from "@/app/actions/guest";

const attendOpts = [
  { v: "Yes", l: "Yes, I’ll be there" },
  { v: "No", l: "Can’t make it" },
  { v: "Maybe", l: "Maybe" },
];
const sideOpts = [
  { v: "Bride", l: "The bride" },
  { v: "Groom", l: "The groom" },
  { v: "Both", l: "Both" },
];

export function RsvpForm({ slug, title, dateShort, hasSides, giveWord }: { slug: string; title: string; dateShort: string; hasSides: boolean; giveWord: string }) {
  const [state, action, pending] = useActionState(submitRsvp, { status: "idle" } as RsvpState);
  const done = useRef<HTMLDivElement>(null);
  const err = state.status === "error" ? state : null;
  const v = err?.values;

  useEffect(() => {
    if (state.status === "done") done.current?.focus();
    if (state.status === "error") document.getElementById(state.field ? `rsvp-${state.field}` : "rsvp-error")?.focus();
  }, [state]);

  if (state.status === "done") {
    const first = state.name.split(" ")[0];
    const head = state.reply === "Yes" ? `See you there, ${first}` : state.reply === "Maybe" ? `Thanks, ${first}` : "Thank you for letting us know";
    const line =
      state.reply === "Yes"
        ? `You’re on the guest list for ${title}, party of ${state.count}.`
        : state.reply === "Maybe"
          ? "We’ve noted you as a maybe. Come back and confirm when you know."
          : `You can still send a ${giveWord}.`;
    return (
      <div ref={done} tabIndex={-1} className="text-center outline-none" role="status">
        <h3 className="heading-display text-4xl text-plum-900">{head}</h3>
        <p className="mt-3 text-ink/75">{line}</p>
        {state.code && (
          <>
            <p className="mt-8 text-xs font-medium tracking-[0.28em] text-gold-700 uppercase">Your access code</p>
            <p className="heading-display mt-2 text-6xl tracking-wide text-plum-900">{state.code}</p>
            <p className="mt-4 text-sm text-ink/70">Show this at the gate on {dateShort}.</p>
          </>
        )}
        {state.sample && <p className="mt-6 text-xs text-ink/60">This is a sample page, so nothing was saved.</p>}
      </div>
    );
  }

  return (
    <form key={err?.attempt ?? 0} action={action} noValidate className="space-y-5">
      <input type="hidden" name="slug" value={slug} />
      <input type="text" name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden="true" />
      <div className="grid gap-5 sm:grid-cols-2">
        <label className="block">
          <span className="label">Full name</span>
          <input id="rsvp-name" name="name" defaultValue={v?.name} autoComplete="name" required className="field" aria-invalid={err?.field === "name" || undefined} aria-describedby={err?.field === "name" ? "rsvp-error" : undefined} />
        </label>
        <label className="block">
          <span className="label">Phone</span>
          <input id="rsvp-phone" name="phone" type="tel" defaultValue={v?.phone} autoComplete="tel" placeholder="0803 000 0000" className="field" aria-invalid={err?.field === "phone" || undefined} aria-describedby={err?.field === "phone" ? "rsvp-error" : undefined} />
        </label>
      </div>
      <Seg label="Attending" name="attend" options={attendOpts} value={v?.attend || "Yes"} />
      <Seg label="Number of people, including you" name="count" options={["1", "2", "3", "4"].map((n) => ({ v: n, l: n }))} value={v?.count || "1"} />
      {hasSides && <Seg label="You’re a guest of" name="side" options={sideOpts} value={v?.side || "Both"} />}
      <label className="block">
        <span className="label">Anything the ushers should know?</span>
        <input name="note" defaultValue={v?.note} placeholder="Wheelchair access, arriving late…" className="field" />
      </label>
      {err && (
        <p id="rsvp-error" tabIndex={-1} role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-800 outline-none">
          {err.message}
        </p>
      )}
      <button type="submit" disabled={pending} className="btn-plum min-h-11 w-full sm:w-auto disabled:opacity-60">
        {pending && <Loader2 className="h-4 w-4 animate-spin" />}
        Send RSVP
      </button>
    </form>
  );
}

export function Seg({ label, name, options, value }: { label: string; name: string; options: { v: string; l: string }[]; value: string }) {
  return (
    <fieldset>
      <legend className="label">{label}</legend>
      <div className="flex flex-wrap gap-2">
        {options.map((o) => (
          <label key={o.v}>
            <input type="radio" name={name} value={o.v} defaultChecked={o.v === value} className="peer sr-only" />
            <span className="inline-flex min-h-11 items-center rounded-full border border-plum-900/25 bg-white px-4 text-sm text-plum-900 transition peer-checked:border-plum-900 peer-checked:bg-plum-900 peer-checked:text-cream-50 peer-focus-visible:ring-3 peer-focus-visible:ring-gold-300">
              {o.l}
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
