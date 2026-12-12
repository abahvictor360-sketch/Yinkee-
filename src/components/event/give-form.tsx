"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { HandHeart, Loader2 } from "lucide-react";
import { recordGift, type GiveState } from "@/app/actions/guest";
import { formatNaira } from "@/lib/format";
import { Seg } from "./rsvp-form";

const quick = [5000, 10000, 20000, 50000];

export function GiveForm({ slug, host, allowAnonymous, msgPh }: { slug: string; host: string; allowAnonymous: boolean; msgPh: string }) {
  const [state, action, pending] = useActionState(recordGift, { status: "idle" } as GiveState);
  const err = state.status === "error" ? state : null;
  const done = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (state.status === "done") done.current?.focus();
    if (state.status === "error") document.getElementById(state.field ? `give-${state.field}` : "give-error")?.focus();
  }, [state]);

  if (state.status === "done") {
    return (
      <div ref={done} tabIndex={-1} className="rounded-[1.75rem] bg-white p-7 text-center text-ink outline-none" role="status">
        <HandHeart className="mx-auto h-10 w-10 text-gold-700" aria-hidden="true" />
        <h3 className="heading-display mt-3 text-3xl text-plum-900">Thank you</h3>
        <p className="mt-2 text-ink/75">
          Your {formatNaira(state.amount)} is on the wall as pending. {host} will confirm once it lands in the account.
        </p>
        {state.sample && <p className="mt-4 text-xs text-ink/60">This is a sample page, so nothing was saved.</p>}
      </div>
    );
  }

  return (
    <form key={err?.attempt ?? 0} action={action} noValidate className="space-y-5 rounded-[1.75rem] bg-white p-6 text-ink sm:p-7">
      <div>
        <h3 className="heading-display text-2xl text-plum-900">2. Tell the host it’s on its way</h3>
        <p className="mt-1 text-sm text-ink/70">The host confirms when the transfer arrives, then it shows on the wall.</p>
      </div>
      <input type="hidden" name="slug" value={slug} />
      <input type="text" name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden="true" />
      <AmountField initial={err?.values.amount ?? ""} invalid={err?.field === "amount"} />
      {allowAnonymous && (
        <Seg label="Show on the wall as" name="show" options={[{ v: "Name", l: "My name" }, { v: "Anonymous", l: "Anonymous" }]} value={err?.values.show || "Name"} />
      )}
      <label className="block">
        <span className="label">Your name</span>
        <input id="give-name" name="name" defaultValue={err?.values.name} autoComplete="name" placeholder="How the host knows you" className="field" aria-invalid={err?.field === "name" || undefined} aria-describedby={err?.field === "name" ? "give-error" : undefined} />
      </label>
      <label className="block">
        <span className="label">A message (optional)</span>
        <textarea name="msg" rows={3} defaultValue={err?.values.msg} placeholder={msgPh || undefined} className="field resize-y" />
      </label>
      {err && (
        <p id="give-error" tabIndex={-1} role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-800 outline-none">
          {err.message}
        </p>
      )}
      <button type="submit" disabled={pending} className="btn-plum min-h-11 w-full disabled:opacity-60">
        {pending && <Loader2 className="h-4 w-4 animate-spin" />}
        I’ve sent it
      </button>
    </form>
  );
}

/** Remounts with the form after each attempt, so a failed submit keeps the amount. */
function AmountField({ initial, invalid }: { initial: string; invalid: boolean }) {
  const [amount, setAmount] = useState(initial);
  return (
    <>
      <label className="block">
        <span className="label">Amount sent (₦)</span>
        <input
          id="give-amount"
          name="amount"
          inputMode="numeric"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          placeholder="e.g. 20,000"
          className="field"
          aria-invalid={invalid || undefined}
          aria-describedby={invalid ? "give-error" : undefined}
        />
      </label>
      <div className="flex flex-wrap gap-2">
        {quick.map((q) => (
          <button key={q} type="button" onClick={() => setAmount(q.toLocaleString("en-NG"))} className="min-h-11 rounded-full border border-plum-900/25 px-4 text-sm text-plum-900 transition hover:border-plum-900">
            {formatNaira(q)}
          </button>
        ))}
      </div>
    </>
  );
}
