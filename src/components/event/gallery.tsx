"use client";

import { useEffect, useState } from "react";
import { X } from "lucide-react";
import type { Photo } from "@/lib/event-page";
import { EventPhoto } from "./photo";

/** Swipeable arch-shaped photos; tap one to see it large. */
export function EventGallery({ photos, title }: { photos: Photo[]; title: string }) {
  const [open, setOpen] = useState<number | null>(null);
  useEffect(() => {
    if (open === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(null);
      if (e.key === "ArrowRight") setOpen((i) => (i === null ? i : (i + 1) % photos.length));
      if (e.key === "ArrowLeft") setOpen((i) => (i === null ? i : (i - 1 + photos.length) % photos.length));
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, photos.length]);

  return (
    <>
      <div className="-mx-6 flex snap-x snap-mandatory gap-5 overflow-x-auto px-6 pb-4 [scrollbar-width:thin]">
        {photos.map((p, i) => (
          <button
            key={i}
            type="button"
            onClick={() => setOpen(i)}
            aria-label={`Open photo ${i + 1} of ${photos.length}`}
            className="group relative aspect-[3/4.2] w-[min(70vw,300px)] shrink-0 snap-center overflow-hidden rounded-t-full rounded-b-3xl border-[3px] border-gold-500/70 shadow-[0_20px_40px_-18px_rgba(34,7,27,0.7)]"
          >
            <EventPhoto src={p} alt="" sizes="300px" className="transition duration-700 group-hover:scale-105" />
          </button>
        ))}
      </div>
      {open !== null && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-plum-950/95 p-4" role="dialog" aria-modal="true" aria-label={`${title}, photo ${open + 1}`} onClick={() => setOpen(null)}>
          <div className="relative h-[85vh] w-full max-w-3xl">
            <EventPhoto src={photos[open]} alt={`${title}, photo ${open + 1}`} sizes="(min-width: 768px) 768px, 100vw" className="!object-contain" />
          </div>
          <button type="button" autoFocus onClick={() => setOpen(null)} className="absolute top-4 right-4 grid h-11 w-11 place-items-center rounded-full bg-cream-50/10 text-cream-50 hover:bg-cream-50/20" aria-label="Close">
            <X className="h-5 w-5" />
          </button>
        </div>
      )}
    </>
  );
}
