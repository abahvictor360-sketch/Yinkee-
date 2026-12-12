"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";

const noop = () => () => {};

/** Curtain cover shown once per visit; parts when the guest opens the invitation. */
export function Opener({ kicker, title, initials, storageKey }: { kicker: string; title: string; initials: string; storageKey: string }) {
  const [state, setState] = useState<"closed" | "opening" | "gone">("closed");
  // Opened earlier in this visit: skip the curtain. The server always renders it closed.
  const seen = useSyncExternalStore(noop, () => !!sessionStorage.getItem(storageKey), () => false);
  const button = useRef<HTMLButtonElement>(null);
  const hidden = seen || state === "gone";

  useEffect(() => {
    if (hidden) return;
    document.documentElement.style.overflow = "hidden";
    button.current?.focus();
    return () => {
      document.documentElement.style.overflow = "";
    };
  }, [hidden]);

  if (hidden && state !== "opening") return null;

  const open = () => {
    sessionStorage.setItem(storageKey, "1");
    document.documentElement.style.overflow = "";
    setState("opening");
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    setTimeout(() => setState("gone"), reduce ? 0 : 1500);
  };
  const opening = state === "opening";

  return (
    <div className="fixed inset-0 z-50 grid place-items-center overflow-hidden px-6 text-center" role="dialog" aria-modal="true" aria-label={`${kicker} ${title}`}>
      <div className={`ev-velvet absolute inset-y-0 left-0 w-[50.5%] shadow-[0_0_60px_rgba(0,0,0,0.6)] transition-transform duration-[1500ms] ease-[cubic-bezier(.7,0,.2,1)] ${opening ? "-translate-x-full" : ""}`} />
      <div className={`ev-velvet absolute inset-y-0 right-0 w-[50.5%] shadow-[0_0_60px_rgba(0,0,0,0.6)] transition-transform duration-[1500ms] ease-[cubic-bezier(.7,0,.2,1)] ${opening ? "translate-x-full" : ""}`} />
      <div className={`relative transition duration-700 ${opening ? "scale-90 opacity-0" : ""}`}>
        <p className="text-[0.72rem] font-medium tracking-[0.34em] text-gold-300 uppercase">{kicker}</p>
        <p className="heading-display mx-auto mt-3 mb-8 max-w-[14ch] text-5xl leading-[1.05] text-cream-50 sm:text-6xl">{title}</p>
        <div className="ev-seal mx-auto mb-9 grid h-24 w-24 place-items-center rounded-full bg-[radial-gradient(circle_at_35%_30%,var(--color-gold-300),var(--color-gold-700)_80%)] shadow-[inset_0_0_0_4px_rgba(253,249,243,0.25),0_14px_30px_rgba(0,0,0,0.45)]" aria-hidden="true">
          <span className="font-display text-3xl font-semibold text-plum-950 italic">{initials}</span>
        </div>
        <button ref={button} type="button" onClick={open} className="btn-gold min-h-11 px-8">
          Open invitation
        </button>
      </div>
    </div>
  );
}
