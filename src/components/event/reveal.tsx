"use client";

import { useEffect, useId, useState } from "react";
import { CalendarCheck, ChevronDown, Gift, HandHeart } from "lucide-react";

const icons = { gift: Gift, heart: HandHeart, rsvp: CalendarCheck };

/**
 * One prominent button that drops down a section's details (gift accounts, the RSVP form…),
 * so the page reads as an invitation first. Any link to #{anchor}, such as the hero buttons, opens it.
 */
export function Reveal({
  label,
  icon,
  anchor,
  tone,
  children,
}: {
  label: string;
  icon: keyof typeof icons;
  anchor: string;
  tone: "dark" | "light";
  children: React.ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const panel = useId();

  useEffect(() => {
    const hash = `#${anchor}`;
    const openIfHash = () => {
      if (window.location.hash === hash) setOpen(true);
    };
    const onClick = (e: MouseEvent) => {
      if ((e.target as Element | null)?.closest?.(`a[href="${hash}"]`)) setOpen(true);
    };
    window.addEventListener("hashchange", openIfHash);
    document.addEventListener("click", onClick);
    queueMicrotask(openIfHash);
    return () => {
      window.removeEventListener("hashchange", openIfHash);
      document.removeEventListener("click", onClick);
    };
  }, [anchor]);

  const Icon = icons[icon];
  return (
    <div>
      <div className="text-center">
        <button
          type="button"
          aria-expanded={open}
          aria-controls={panel}
          onClick={() => setOpen((o) => !o)}
          className={`min-h-14 px-8 text-base ${tone === "dark" ? "btn-gold shadow-[0_18px_40px_-16px_rgba(212,166,74,0.8)]" : "btn-plum shadow-[0_18px_40px_-18px_rgba(34,7,27,0.7)]"}`}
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
