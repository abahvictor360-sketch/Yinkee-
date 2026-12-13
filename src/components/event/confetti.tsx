"use client";

import { useEffect, useRef } from "react";

const EVENT = "yin:confetti";
import { PartyPopper } from "lucide-react";

const colors = ["#d4a64a", "#f0d58c", "#fff8ec", "#8c2f6f", "#c9579a", "#5b1a48"];

type Piece = { x: number; y: number; vx: number; vy: number; w: number; h: number; r: number; vr: number; c: string; life: number };

/** A burst of falling confetti when the page opens, and again on tap. Skipped for reduced motion. */
export function Confetti() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const fire = useRef<() => void>(() => {});

  useEffect(() => {
    const el = canvas.current;
    const ctx = el?.getContext("2d");
    if (!el || !ctx) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    let pieces: Piece[] = [];
    let frame = 0;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      el.width = window.innerWidth * dpr;
      el.height = window.innerHeight * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    const tick = () => {
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
      pieces = pieces.filter((p) => p.y < window.innerHeight + 20 && p.life > 0);
      for (const p of pieces) {
        p.vy += 0.06;
        p.vx *= 0.99;
        p.x += p.vx + Math.sin(p.y / 30) * 0.6;
        p.y += p.vy;
        p.r += p.vr;
        p.life -= 1;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.r);
        ctx.scale(1, Math.cos(p.r * 1.7));
        ctx.fillStyle = p.c;
        ctx.globalAlpha = Math.min(1, p.life / 40);
        ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
        ctx.restore();
      }
      frame = pieces.length ? requestAnimationFrame(tick) : 0;
    };
    fire.current = () => {
      if (reduced.matches) return;
      const w = window.innerWidth;
      const count = w < 640 ? 110 : 180;
      for (let i = 0; i < count; i++) {
        const fromLeft = i % 2 === 0;
        pieces.push({
          x: fromLeft ? -10 : w + 10,
          y: window.innerHeight * (0.35 + Math.random() * 0.3),
          vx: (fromLeft ? 1 : -1) * (4 + Math.random() * 7),
          vy: -(6 + Math.random() * 8),
          w: 6 + Math.random() * 6,
          h: 9 + Math.random() * 8,
          r: Math.random() * Math.PI,
          vr: (Math.random() - 0.5) * 0.3,
          c: colors[i % colors.length],
          life: 260 + Math.random() * 120,
        });
      }
      if (!frame) frame = requestAnimationFrame(tick);
    };

    resize();
    window.addEventListener("resize", resize);
    const again = () => fire.current();
    window.addEventListener(EVENT, again);
    const start = setTimeout(() => fire.current(), 500);
    return () => {
      clearTimeout(start);
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", resize);
      window.removeEventListener(EVENT, again);
    };
  }, []);

  return <canvas ref={canvas} aria-hidden="true" className="pointer-events-none fixed inset-0 z-40 h-full w-full print:hidden" />;
}

/** Throws another burst. Lives in the hero, next to RSVP. */
export function ConfettiButton() {
  return (
    <button type="button" onClick={() => window.dispatchEvent(new Event(EVENT))} className="btn-outline-light min-h-11 motion-reduce:hidden">
      <PartyPopper className="h-4 w-4" /> Celebrate
    </button>
  );
}
