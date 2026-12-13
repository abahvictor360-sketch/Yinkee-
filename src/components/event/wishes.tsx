"use client";

import { useActionState, useState } from "react";
import { Heart, Loader2, MessageCircleHeart } from "lucide-react";
import { submitWish, type WishState } from "@/app/actions/wishes";
import type { WishItem } from "@/lib/page-extras";

type Copy = { title: string; note: string; placeholder: string; button: string; empty: string; thanks: string };

const when = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", timeZone: "Africa/Lagos" });

export function Wishes({ slug, copy, wishes, mourning }: { slug: string; copy: Copy; wishes: WishItem[]; mourning: boolean }) {
  const [mine, setMine] = useState<WishItem[]>([]);
  const [state, action, pending] = useActionState(async (prev: WishState, fd: FormData) => {
    const r = await submitWish(prev, fd);
    if (r.status === "done") setMine((m) => [{ who: r.who, anonymous: r.anonymous, message: r.message, at: new Date(r.at).toISOString() }, ...m]);
    return r;
  }, { status: "idle" } as WishState);
  const err = state.status === "error" ? state : null;
  const [anonymous, setAnonymous] = useState(false);
  const [writing, setWriting] = useState(0);
  const all = [...mine, ...wishes];
  const Icon = mourning ? Heart : MessageCircleHeart;

  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,26rem)_1fr]">
      <div className="h-fit rounded-[1.75rem] bg-white p-6 shadow-sm ring-1 ring-plum-900/5 sm:p-7 lg:sticky lg:top-28">
        {state.status === "done" && state.at > writing ? (
          <div role="status" className="text-center">
            <Icon className="mx-auto h-10 w-10 text-gold-700" aria-hidden="true" />
            <p className="mt-3 text-ink/80">{copy.thanks}</p>
            <button type="button" onClick={() => setWriting(Date.now())} className="mt-5 inline-flex min-h-11 items-center text-sm font-medium text-gold-700 hover:underline">
              Write another
            </button>
          </div>
        ) : (
          <form key={`${err?.at ?? 0}-${writing}`} action={action} noValidate className="space-y-5">
            <input type="hidden" name="slug" value={slug} />
            <input type="text" name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden="true" />
            <fieldset>
              <legend className="label">Sign as</legend>
              <div className="flex flex-wrap gap-2">
                {[{ v: false, l: "My name" }, { v: true, l: "Anonymous" }].map((o) => (
                  <button key={o.l} type="button" aria-pressed={anonymous === o.v} onClick={() => setAnonymous(o.v)} className={`inline-flex min-h-11 items-center rounded-full border px-4 text-sm transition ${anonymous === o.v ? "border-plum-900 bg-plum-900 text-cream-50" : "border-plum-900/25 bg-white text-plum-900 hover:border-plum-900"}`}>
                    {o.l}
                  </button>
                ))}
              </div>
              {anonymous && <input type="hidden" name="anonymous" value="on" />}
            </fieldset>
            {anonymous ? (
              <p className="rounded-xl bg-cream-50 px-4 py-3 text-sm text-ink/75">Your name won’t be saved or shown, not even to the host.</p>
            ) : (
              <label className="block">
                <span className="label">Your name</span>
                <input name="name" defaultValue={err?.name} autoComplete="name" maxLength={80} className="field" />
              </label>
            )}
            <label className="block">
              <span className="label">Your message</span>
              <textarea name="message" rows={4} maxLength={1000} defaultValue={err?.message_} placeholder={copy.placeholder} className="field resize-y" required />
            </label>
            {err && <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-800">{err.message}</p>}
            <button type="submit" disabled={pending} className="btn-plum min-h-11 w-full disabled:opacity-60">
              {pending && <Loader2 className="h-4 w-4 animate-spin" />}
              {copy.button}
            </button>
          </form>
        )}
      </div>

      <div>
        {all.length === 0 ? (
          <p className="rounded-[1.75rem] border border-dashed border-plum-900/20 px-6 py-12 text-center text-ink/70">{copy.empty}</p>
        ) : (
          <ul className="columns-1 gap-4 sm:columns-2 [&>li]:mb-4">
            {all.map((w, i) => (
              <li key={`${w.at}-${i}`} className="break-inside-avoid rounded-2xl bg-white p-5 shadow-sm ring-1 ring-plum-900/5">
                <p className="leading-relaxed whitespace-pre-line text-ink/85">{w.message}</p>
                <p className="mt-3 flex items-center justify-between gap-3 text-sm">
                  <span className="font-medium text-plum-900">{w.anonymous ? "Anonymous" : w.who}</span>
                  <span className="text-ink/55">{when.format(new Date(w.at))}</span>
                </p>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
