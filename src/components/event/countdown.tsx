"use client";

import { useNow } from "@/lib/client/use-now";

const pad = (n: number) => String(n).padStart(2, "0");

/** Live Days / Hours / Minutes / Seconds until the event starts. */
export function Countdown({ target }: { target: number }) {
  const now = useNow(true);

  const left = now === null ? null : Math.max(0, target - now);
  const units =
    left === null
      ? [["–", "Days"], ["–", "Hours"], ["–", "Minutes"], ["–", "Seconds"]]
      : [
          [String(Math.floor(left / 864e5)), "Days"],
          [pad(Math.floor(left / 36e5) % 24), "Hours"],
          [pad(Math.floor(left / 6e4) % 60), "Minutes"],
          [pad(Math.floor(left / 1e3) % 60), "Seconds"],
        ];

  return (
    <div className="grid grid-cols-4 gap-2 sm:gap-4" role="timer" aria-label="Countdown">
      {units.map(([v, l]) => (
        <div key={l} className="rounded-2xl bg-white px-2 py-4 text-center shadow-sm ring-1 ring-plum-900/5 sm:py-6">
          <div className="heading-display text-4xl text-plum-900 tabular-nums sm:text-6xl">{v}</div>
          <div className="mt-1 text-[0.65rem] font-medium tracking-[0.2em] text-ink/70 uppercase sm:text-xs">{l}</div>
        </div>
      ))}
    </div>
  );
}
