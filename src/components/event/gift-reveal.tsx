"use client";

import { useEffect, useId, useState } from "react";
import { ChevronDown, Gift, HandHeart } from "lucide-react";

/**
 * Keeps account numbers and the gift form folded away behind one button,
 * so the page reads as an invitation, not a request for money.
 * Any link to #give (such as the hero button) opens it.
 */
export function GiftReveal({ label, mourning, children }: { label: string; mourning: boolean; children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  const panel = useId();

  useEffect(() => {
    const openIfGive = () => {
      if (window.location.hash === "#give") setOpen(true);
    };
    const onClick = (e: MouseEvent) => {
      if ((e.target as Element | null)?.closest?.('a[href="#give"]')) setOpen(true);
    };
    window.addEventListener("hashchange", openIfGive);
    document.addEventListener("click", onClick);
    queueMicrotask(openIfGive);
    return () => {
      window.removeEventListener("hashchange", openIfGive);
      document.removeEventListener("click", onClick);
    };
  }, []);

  const Icon = mourning ? HandHeart : Gift;
  return (
    <div>
      <div className="text-center">
        <button
          type="button"
          aria-expanded={open}
          aria-controls={panel}
          onClick={() => setOpen((o) => !o)}
          className="btn-gold min-h-14 px-8 text-base shadow-[0_18px_40px_-16px_rgba(212,166,74,0.8)]"
        >
          <Icon className="h-5 w-5" /> {label}
          <ChevronDown className={`h-5 w-5 transition-transform duration-300 ${open ? "rotate-180" : ""}`} />
        </button>
      </div>
      <div id={panel} hidden={!open} className="mt-10 motion-safe:animate-[yin-rise_0.4s_ease-out]">
        {children}
      </div>
    </div>
  );
}
