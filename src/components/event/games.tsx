"use client";

import { useState } from "react";
import { Brain, Check, Puzzle, RotateCcw, Shuffle, Sparkles, Trophy, X } from "lucide-react";
import type { Games as GamesData, QuizItem } from "@/lib/page-extras";

type Tab = "puzzle" | "memory" | "quiz";

export function Games({ games, photos, quizTitle }: { games: GamesData; photos: string[]; quizTitle: string }) {
  const tabs: { id: Tab; label: string; Icon: typeof Puzzle }[] = [];
  if (games.puzzle && games.puzzlePhoto) tabs.push({ id: "puzzle", label: "Photo puzzle", Icon: Puzzle });
  if (games.memory && photos.length >= 3) tabs.push({ id: "memory", label: "Memory match", Icon: Brain });
  if (games.quiz.length) tabs.push({ id: "quiz", label: quizTitle, Icon: Sparkles });
  const [tab, setTab] = useState<Tab | undefined>(tabs[0]?.id);
  if (!tabs.length) return null;

  return (
    <div>
      {tabs.length > 1 && (
        <div role="tablist" aria-label="Games" className="mb-8 flex flex-wrap justify-center gap-2">
          {tabs.map((t) => (
            <button key={t.id} type="button" role="tab" aria-selected={tab === t.id} onClick={() => setTab(t.id)} className={`inline-flex min-h-11 items-center gap-2 rounded-full border px-5 text-sm font-medium transition ${tab === t.id ? "border-gold-300 bg-gold-300 text-plum-950" : "border-cream-50/25 text-cream-50 hover:border-cream-50"}`}>
              <t.Icon className="h-4 w-4" /> {t.label}
            </button>
          ))}
        </div>
      )}
      <div role={tabs.length > 1 ? "tabpanel" : undefined}>
        {tab === "puzzle" && <PhotoPuzzle photo={games.puzzlePhoto} />}
        {tab === "memory" && <MemoryMatch photos={photos} />}
        {tab === "quiz" && <Quiz items={games.quiz} />}
      </div>
    </div>
  );
}

function shuffled<T>(list: T[]) {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/* ── Photo puzzle: a sliding-tile puzzle made from one picture ── */

const neighbours = (i: number, n: number) => [i - n, i + n, i % n ? i - 1 : -1, (i + 1) % n ? i + 1 : -1].filter((x) => x >= 0 && x < n * n);

function PhotoPuzzle({ photo }: { photo: string }) {
  const [n, setN] = useState(3);
  const solved = (size: number) => Array.from({ length: size * size }, (_, i) => i);
  const [tiles, setTiles] = useState(() => solved(3));
  const [moves, setMoves] = useState(0);
  const [playing, setPlaying] = useState(false);
  const blank = n * n - 1;
  const won = playing && tiles.every((t, i) => t === i);

  function start(size = n) {
    // Shuffle with random legal moves so the puzzle can always be solved.
    let t = solved(size);
    let hole = size * size - 1;
    let prev = -1;
    for (let k = 0; k < size * size * 25; k++) {
      const opts = neighbours(hole, size).filter((x) => x !== prev);
      const pick = opts[Math.floor(Math.random() * opts.length)];
      t = [...t];
      [t[hole], t[pick]] = [t[pick], t[hole]];
      prev = hole;
      hole = pick;
    }
    if (t.every((x, i) => x === i)) return start(size);
    setN(size);
    setTiles(t);
    setMoves(0);
    setPlaying(true);
  }

  function move(pos: number) {
    if (!playing || won) return;
    const hole = tiles.indexOf(blank);
    if (!neighbours(hole, n).includes(pos)) return;
    const t = [...tiles];
    [t[hole], t[pos]] = [t[pos], t[hole]];
    setTiles(t);
    setMoves((m) => m + 1);
  }

  return (
    <div className="mx-auto max-w-md text-center">
      <div className="relative mx-auto aspect-square w-full max-w-[22rem] overflow-hidden rounded-2xl bg-plum-900 shadow-[0_25px_60px_-20px_rgba(0,0,0,0.7)] ring-1 ring-gold-300/30">
        {!playing ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={photo} alt="The puzzle picture" className="h-full w-full object-cover" />
        ) : (
          <div className="grid h-full w-full gap-0.5 p-0.5" style={{ gridTemplateColumns: `repeat(${n}, 1fr)` }}>
            {tiles.map((t, pos) => {
              const r = Math.floor(t / n);
              const c = t % n;
              const isBlank = t === blank && !won;
              return (
                <button
                  key={t}
                  type="button"
                  onClick={() => move(pos)}
                  disabled={isBlank || won}
                  aria-label={isBlank ? "Empty space" : `Tile ${t + 1}, in place ${pos + 1}`}
                  className={`relative overflow-hidden rounded-[3px] transition-transform duration-150 ${isBlank ? "bg-plum-950/60" : "hover:brightness-110 focus-visible:z-10 focus-visible:ring-3 focus-visible:ring-gold-300"}`}
                >
                  {!isBlank && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={photo} alt="" draggable={false} className="pointer-events-none absolute max-w-none object-cover" style={{ width: `${n * 100}%`, height: `${n * 100}%`, left: `${-c * 100}%`, top: `${-r * 100}%` }} />
                  )}
                </button>
              );
            })}
          </div>
        )}
      </div>
      <p aria-live="polite" className="mt-5 min-h-6 text-cream-50/85">
        {won ? (
          <span className="inline-flex items-center gap-2 font-medium text-gold-300"><Trophy className="h-5 w-5" /> Solved in {moves} moves!</span>
        ) : playing ? (
          `${moves} moves. Tap a tile next to the empty space to slide it.`
        ) : (
          "Shuffle the picture, then slide the tiles back into place."
        )}
      </p>
      <div className="mt-4 flex flex-wrap justify-center gap-3">
        <button type="button" onClick={() => start(3)} className={n === 3 || !playing ? "btn-gold min-h-11" : "btn-outline-light min-h-11"}>
          <Shuffle className="h-4 w-4" /> {playing ? "Easy 3×3" : "Shuffle & play"}
        </button>
        <button type="button" onClick={() => start(4)} className={playing && n === 4 ? "btn-gold min-h-11" : "btn-outline-light min-h-11"}>
          <Shuffle className="h-4 w-4" /> Hard 4×4
        </button>
      </div>
    </div>
  );
}

/* ── Memory match: flip cards to find pairs of gallery photos ── */

function MemoryMatch({ photos }: { photos: string[] }) {
  const pool = photos.slice(0, 6);
  const [deck, setDeck] = useState<number[]>([]);
  const [open, setOpen] = useState<number[]>([]);
  const [found, setFound] = useState<number[]>([]);
  const [moves, setMoves] = useState(0);
  const [busy, setBusy] = useState(false);
  const won = deck.length > 0 && found.length === pool.length;

  function start() {
    setDeck(shuffled([...pool.keys(), ...pool.keys()]));
    setOpen([]);
    setFound([]);
    setMoves(0);
    setBusy(false);
  }

  function flip(i: number) {
    if (busy || open.includes(i) || found.includes(deck[i])) return;
    const next = [...open, i];
    setOpen(next);
    if (next.length < 2) return;
    setMoves((m) => m + 1);
    if (deck[next[0]] === deck[next[1]]) {
      setFound((f) => [...f, deck[i]]);
      setOpen([]);
    } else {
      setBusy(true);
      setTimeout(() => {
        setOpen([]);
        setBusy(false);
      }, 900);
    }
  }

  if (!deck.length) {
    return (
      <div className="text-center">
        <p className="text-cream-50/85">Find the {pool.length} pairs of photos in as few turns as you can.</p>
        <button type="button" onClick={start} className="btn-gold mt-6 min-h-11"><Brain className="h-4 w-4" /> Start the game</button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl text-center">
      <ul className={`grid gap-2 sm:gap-3 ${deck.length > 8 ? "grid-cols-4" : "grid-cols-3 sm:grid-cols-4"}`}>
        {deck.map((p, i) => {
          const shown = open.includes(i) || found.includes(p);
          return (
            <li key={i}>
              <button
                type="button"
                onClick={() => flip(i)}
                aria-label={shown ? `Card ${i + 1}, photo ${p + 1}${found.includes(p) ? ", matched" : ""}` : `Card ${i + 1}, face down`}
                className={`relative block aspect-square w-full overflow-hidden rounded-xl transition duration-300 ${shown ? "ring-2 ring-gold-300" : "bg-gradient-to-br from-plum-700 to-plum-900 ring-1 ring-gold-300/30 hover:ring-gold-300"} ${found.includes(p) ? "opacity-80" : ""}`}
              >
                {shown ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={pool[p]} alt="" className="h-full w-full object-cover" />
                ) : (
                  <span className="font-display text-3xl text-gold-300/70" aria-hidden="true">Y</span>
                )}
              </button>
            </li>
          );
        })}
      </ul>
      <p aria-live="polite" className="mt-5 text-cream-50/85">
        {won ? <span className="inline-flex items-center gap-2 font-medium text-gold-300"><Trophy className="h-5 w-5" /> All pairs found in {moves} turns!</span> : `${found.length} of ${pool.length} pairs · ${moves} turns`}
      </p>
      <button type="button" onClick={start} className="btn-outline-light mt-4 min-h-11"><RotateCcw className="h-4 w-4" /> Play again</button>
    </div>
  );
}

/* ── Quiz: how well do you know the hosts? ── */

function Quiz({ items }: { items: QuizItem[] }) {
  const [i, setI] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const done = i >= items.length;
  const item = items[i];

  function choose(k: number) {
    if (picked !== null) return;
    setPicked(k);
    if (k === item.answer) setScore((s) => s + 1);
  }

  if (done) {
    const ratio = score / items.length;
    return (
      <div className="mx-auto max-w-lg text-center" role="status">
        <Trophy className="mx-auto h-12 w-12 text-gold-300" aria-hidden="true" />
        <p className="heading-display mt-4 text-5xl text-cream-50">{score} of {items.length}</p>
        <p className="mt-2 text-cream-50/85">{ratio === 1 ? "Perfect! You really know them." : ratio >= 0.5 ? "Not bad at all!" : "Time to catch up with them at the party!"}</p>
        <button type="button" onClick={() => { setI(0); setScore(0); setPicked(null); }} className="btn-gold mt-6 min-h-11"><RotateCcw className="h-4 w-4" /> Play again</button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-xl">
      <p className="text-center text-sm tracking-[0.2em] text-gold-300 uppercase">Question {i + 1} of {items.length}</p>
      <h3 className="heading-display mt-3 text-center text-3xl text-cream-50">{item.q}</h3>
      <ul className="mt-7 grid gap-3">
        {item.options.map((o, k) => {
          const right = picked !== null && k === item.answer;
          const wrong = picked === k && k !== item.answer;
          return (
            <li key={k}>
              <button
                type="button"
                onClick={() => choose(k)}
                disabled={picked !== null}
                className={`flex min-h-12 w-full items-center justify-between gap-3 rounded-2xl border px-5 py-3 text-left transition disabled:cursor-default disabled:opacity-100 ${right ? "border-gold-300 bg-gold-300 font-medium text-plum-950" : wrong ? "border-red-300 bg-red-300/20 text-cream-50" : "border-cream-50/20 bg-cream-50/[0.06] text-cream-50 enabled:hover:border-cream-50/60"}`}
              >
                {o}
                {right && <Check className="h-5 w-5 shrink-0" aria-label="Right answer" />}
                {wrong && <X className="h-5 w-5 shrink-0" aria-label="Wrong answer" />}
              </button>
            </li>
          );
        })}
      </ul>
      <p aria-live="polite" className="mt-4 min-h-6 text-center text-cream-50/85">
        {picked === null ? "" : picked === item.answer ? "That’s right!" : `The answer was “${item.options[item.answer]}”.`}
      </p>
      {picked !== null && (
        <div className="mt-4 text-center">
          <button type="button" onClick={() => { setI((x) => x + 1); setPicked(null); }} className="btn-gold min-h-11">
            {i + 1 < items.length ? "Next question" : "See my score"}
          </button>
        </div>
      )}
    </div>
  );
}
