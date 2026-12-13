"use client";

import { useEffect, useRef, useSyncExternalStore } from "react";
import { PartyPopper } from "lucide-react";
import { celebrate } from "@/app/actions/celebrate";

const EVENT = "yin:confetti";
const colors = ["#d4a64a", "#f0d58c", "#fff8ec", "#8c2f6f", "#c9579a", "#5b1a48"];

type Piece = { x: number; y: number; vx: number; vy: number; w: number; h: number; r: number; vr: number; c: string; life: number; sway: number };

/**
 * Confetti for celebration pages: a gentle, continuous fall over the whole page,
 * plus a big burst when the page opens and each time someone taps Celebrate.
 * Skipped entirely for people who prefer reduced motion, and paused while the tab is hidden.
 */
export function Confetti() {
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const el = canvas.current;
    const ctx = el?.getContext("2d");
    if (!el || !ctx) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    let W = 0;
    let H = 0;
    let burst: Piece[] = [];
    let ambient: Piece[] = [];
    let frame = 0;

    const drift = (y: number): Piece => ({
      x: Math.random() * W,
      y,
      vx: (Math.random() - 0.5) * 0.4,
      vy: 0.5 + Math.random() * 0.9,
      w: 4 + Math.random() * 4,
      h: 6 + Math.random() * 6,
      r: Math.random() * Math.PI,
      vr: (Math.random() - 0.5) * 0.06,
      c: colors[Math.floor(Math.random() * colors.length)],
      life: Infinity,
      sway: Math.random() * Math.PI * 2,
    });
    const resize = () => {
      W = window.innerWidth;
      H = window.innerHeight;
      el.width = W * dpr;
      el.height = H * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const target = W < 640 ? 22 : 40;
      while (ambient.length < target) ambient.push(drift(Math.random() * H));
      ambient = ambient.slice(0, target);
    };
    const draw = (p: Piece, alpha: number) => {
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.r);
      ctx.scale(1, Math.cos(p.r * 1.7));
      ctx.fillStyle = p.c;
      ctx.globalAlpha = alpha;
      ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
      ctx.restore();
    };
    const tick = () => {
      ctx.clearRect(0, 0, W, H);
      for (const p of ambient) {
        p.sway += 0.02;
        p.x += p.vx + Math.sin(p.sway) * 0.35;
        p.y += p.vy;
        p.r += p.vr;
        if (p.y > H + 12) Object.assign(p, drift(-12));
        draw(p, 0.7);
      }
      burst = burst.filter((p) => p.y < H + 20 && p.life > 0);
      for (const p of burst) {
        p.vy += 0.06;
        p.vx *= 0.99;
        p.x += p.vx + Math.sin(p.y / 30) * 0.6;
        p.y += p.vy;
        p.r += p.vr;
        p.life -= 1;
        draw(p, Math.min(1, p.life / 40));
      }
      frame = requestAnimationFrame(tick);
    };
    const fire = () => {
      if (reduced.matches) return;
      const count = W < 640 ? 110 : 180;
      for (let i = 0; i < count; i++) {
        const fromLeft = i % 2 === 0;
        burst.push({
          x: fromLeft ? -10 : W + 10,
          y: H * (0.35 + Math.random() * 0.3),
          vx: (fromLeft ? 1 : -1) * (4 + Math.random() * 7),
          vy: -(6 + Math.random() * 8),
          w: 6 + Math.random() * 6,
          h: 9 + Math.random() * 8,
          r: Math.random() * Math.PI,
          vr: (Math.random() - 0.5) * 0.3,
          c: colors[i % colors.length],
          life: 260 + Math.random() * 120,
          sway: 0,
        });
      }
    };
    const start = () => {
      if (!frame && !reduced.matches && !document.hidden) frame = requestAnimationFrame(tick);
    };
    const stop = () => {
      cancelAnimationFrame(frame);
      frame = 0;
      ctx.clearRect(0, 0, W, H);
    };
    const onVisibility = () => (document.hidden ? stop() : start());
    const onMotion = () => (reduced.matches ? stop() : start());

    resize();
    start();
    const opening = setTimeout(fire, 500);
    window.addEventListener("resize", resize);
    window.addEventListener(EVENT, fire);
    document.addEventListener("visibilitychange", onVisibility);
    reduced.addEventListener("change", onMotion);
    return () => {
      clearTimeout(opening);
      stop();
      window.removeEventListener("resize", resize);
      window.removeEventListener(EVENT, fire);
      document.removeEventListener("visibilitychange", onVisibility);
      reduced.removeEventListener("change", onMotion);
    };
  }, []);

  return <canvas ref={canvas} aria-hidden="true" className="pointer-events-none fixed inset-0 z-40 h-full w-full print:hidden" />;
}

/* ── The shared celebration count: the button adds to it, the counter line shows it ── */

const store = { value: null as number | null, unsent: 0, timer: 0 as ReturnType<typeof setTimeout> | 0, subs: new Set<() => void>() };
const subscribe = (fn: () => void) => {
  store.subs.add(fn);
  return () => store.subs.delete(fn);
};
const emit = () => store.subs.forEach((fn) => fn());

function useCount(initial: number) {
  return useSyncExternalStore(subscribe, () => store.value ?? initial, () => initial);
}

/** Send taps in small batches so a burst of tapping is one request, not dozens. */
function flush(slug: string) {
  store.timer = 0;
  const taps = Math.min(store.unsent, 25);
  if (!taps) return;
  store.unsent -= taps;
  celebrate(slug, taps).then((total) => {
    if (total === null) return;
    // Others may have celebrated meanwhile: take the server's total, plus taps still waiting to send.
    store.value = Math.max(store.value ?? 0, total + store.unsent);
    emit();
  });
  if (store.unsent) store.timer = setTimeout(() => flush(slug), 800);
}

/** Throws another burst and counts one more celebration. Lives in the hero, next to RSVP. */
export function ConfettiButton({ slug, initial }: { slug: string; initial: number }) {
  const count = useCount(initial);
  return (
    <button
      type="button"
      onClick={() => {
        window.dispatchEvent(new Event(EVENT));
        store.value = count + 1;
        store.unsent += 1;
        emit();
        if (!store.timer) store.timer = setTimeout(() => flush(slug), 800);
      }}
      className="btn-outline-light min-h-11 active:scale-95"
    >
      <PartyPopper className="h-4 w-4" /> Celebrate
      <span className="rounded-full bg-gold-300 px-2 py-0.5 text-xs font-semibold text-plum-950 tabular-nums">{count.toLocaleString("en-NG")}</span>
    </button>
  );
}

/** "1,024 celebrations for Raph & Blessing" under the hero buttons. */
export function CelebrationCount({ initial, name }: { initial: number; name: string }) {
  const count = useCount(initial);
  return (
    <p aria-live="polite" className="mt-4 text-sm text-cream-50/80">
      {count === 0 ? (
        <>Tap Celebrate to be the first to cheer for {name}</>
      ) : (
        <>
          <b className="font-semibold text-gold-300 tabular-nums">{count.toLocaleString("en-NG")}</b> {count === 1 ? "celebration" : "celebrations"} for {name} so far
        </>
      )}
    </p>
  );
}
