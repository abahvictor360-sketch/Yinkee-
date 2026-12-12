"use client";

import Link from "next/link";
import { useActionState, useEffect, useRef } from "react";
import { Check, Heart, Loader2 } from "lucide-react";
import { submitDateChoices, type ChooseState } from "@/app/actions/date-plans";
import { categoryHint, groupOptions, isMulti, type DateChoices, type DateOption } from "@/lib/date-plan";

type Props = {
  token: string;
  options: DateOption[];
  initial: { choices: DateChoices; name: string; note: string };
  fromName: string;
};

export function ChooseForm({ token, options, initial, fromName }: Props) {
  const [state, action, pending] = useActionState(submitDateChoices, { status: "idle" } as ChooseState);
  const done = useRef<HTMLDivElement>(null);
  const err = state.status === "error" ? state : null;
  const picks = new Set(err ? err.values.picks : Object.values(initial.choices).flat());
  const name = err ? err.values.name : initial.name;
  const note = err ? err.values.note : initial.note;

  useEffect(() => {
    if (state.status === "done") done.current?.focus();
    if (state.status === "error") document.getElementById("choose-error")?.focus();
  }, [state]);

  if (state.status === "done") {
    return (
      <div ref={done} tabIndex={-1} role="status" className="rounded-[2rem] bg-white p-8 text-center shadow-sm ring-1 ring-plum-900/5 outline-none sm:p-12">
        <Heart className="mx-auto h-10 w-10 text-gold-600" aria-hidden="true" />
        <h2 className="heading-display mt-4 text-4xl text-plum-900">Thank you, {state.name.split(" ")[0]}</h2>
        <p className="mt-3 text-ink/75">Your choices have been sent to {fromName}.</p>
        {state.signedIn ? (
          <p className="mt-2 text-sm text-ink/70">They’re saved to your profile too.</p>
        ) : null}
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          {state.signedIn && (
            <Link href="/dashboard/dates" prefetch={false} className="btn-plum">
              See my date plans
            </Link>
          )}
          <Link href="/dashboard/dates/new" prefetch={false} className="inline-flex min-h-11 items-center gap-2 rounded-full border border-plum-900/25 px-5 text-sm font-medium text-plum-900 transition hover:border-plum-900">
            Plan a date back
          </Link>
        </div>
      </div>
    );
  }

  return (
    <form key={err?.attempt ?? 0} action={action} noValidate className="space-y-6">
      <input type="hidden" name="token" value={token} />
      <input type="text" name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden="true" />

      {groupOptions(options).map((g) => {
        const multi = isMulti(g.category);
        return (
          <fieldset key={g.category} className="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-plum-900/5">
            <legend className="sr-only">{categoryHint[g.category].title}</legend>
            <div className="flex flex-wrap items-baseline justify-between gap-2" aria-hidden="true">
              <p className="font-display text-2xl font-semibold text-plum-900">{categoryHint[g.category].title}</p>
              <p className="text-xs font-medium tracking-[0.18em] text-gold-700 uppercase">{multi ? "Pick any" : "Pick one"}</p>
            </div>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {g.items.map((o) => (
                <label
                  key={o.id}
                  className="group flex min-h-11 cursor-pointer items-start gap-3 rounded-2xl bg-cream-50 px-4 py-3 ring-1 ring-plum-900/10 transition hover:ring-plum-900/30 has-[:checked]:bg-plum-900 has-[:checked]:text-cream-50 has-[:checked]:ring-plum-900 has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-gold-500"
                >
                  <input
                    type={multi ? "checkbox" : "radio"}
                    name={g.category}
                    value={o.id}
                    defaultChecked={picks.has(o.id)}
                    className="sr-only"
                  />
                  <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full ring-1 ring-plum-900/25 group-has-[:checked]:bg-gold-300 group-has-[:checked]:text-plum-950 group-has-[:checked]:ring-gold-300" aria-hidden="true">
                    <Check className="hidden h-3.5 w-3.5 group-has-[:checked]:block" />
                  </span>
                  <span>
                    <span className="block font-medium">{o.label}</span>
                    {o.detail && <span className="block text-sm text-ink/65 group-has-[:checked]:text-cream-50/75">{o.detail}</span>}
                  </span>
                </label>
              ))}
            </div>
          </fieldset>
        );
      })}

      <div className="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-plum-900/5">
        <div className="grid gap-5">
          <label className="block">
            <span className="label">Your name</span>
            <input name="name" className="field" defaultValue={name} required maxLength={80} autoComplete="given-name" aria-invalid={err?.message === "Enter your name." || undefined} />
          </label>
          <label className="block">
            <span className="label">A note back (optional)</span>
            <textarea name="note" rows={3} className="field" defaultValue={note} maxLength={1000} />
          </label>
        </div>
      </div>

      {err && (
        <p id="choose-error" tabIndex={-1} role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-800 outline-none">
          {err.message}
        </p>
      )}
      <button type="submit" className="btn-gold w-full sm:w-auto" disabled={pending}>
        {pending && <Loader2 className="h-4 w-4 animate-spin" />}
        Send my choices
      </button>
    </form>
  );
}
