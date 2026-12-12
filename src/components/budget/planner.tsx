"use client";

import Link from "next/link";
import { useActionState, useMemo, useState } from "react";
import { CheckCircle2, Loader2, Plus, Printer, Search, Trash2 } from "lucide-react";
import { saveBudget, type BudgetState } from "@/app/actions/budgets";
import { estimateFor, totals, type BudgetLine } from "@/lib/budget";
import { formatNaira } from "@/lib/format";

type CatalogueItem = { name: string; vendor_category: string | null; basis: "fixed" | "per_guest"; estimate: number; event_types: string[] };

type Props = {
  catalogue: CatalogueItem[];
  eventTypes: readonly string[];
  signedIn: boolean;
  saved: { id: string; title: string; event_type: string; guests: number; lines: BudgetLine[] } | null;
};

const fromCatalogue = (catalogue: CatalogueItem[], type: string): BudgetLine[] =>
  catalogue
    .filter((c) => c.event_types.includes(type))
    .map((c) => ({ name: c.name, category: c.vendor_category, basis: c.basis, unit: c.estimate, included: true, actual: null, paid: false }));

const findLabel: Record<string, string> = {
  "Cakes & baking": "a baker",
  "Event planner": "a planner",
  MC: "an MC",
  DJ: "a DJ",
  "Surprise planner": "a surprise planner",
  Decor: "decorators",
  "Photography & video": "a photographer",
  Catering: "caterers",
};

const toNum = (v: string) => {
  const n = parseInt(v.replace(/[^\d]/g, ""), 10);
  return Number.isFinite(n) ? n : null;
};

export function BudgetPlanner({ catalogue, eventTypes, signedIn, saved }: Props) {
  const [state, action, pending] = useActionState(saveBudget, { status: "idle" } as BudgetState);
  const [type, setType] = useState(saved?.event_type ?? "Wedding");
  const [guests, setGuests] = useState(saved?.guests ?? 150);
  const [title, setTitle] = useState(saved?.title ?? "");
  const [lines, setLines] = useState<BudgetLine[]>(() => saved?.lines ?? fromCatalogue(catalogue, "Wedding"));
  const [newName, setNewName] = useState("");
  const [newEst, setNewEst] = useState("");
  const t = useMemo(() => totals(lines, guests), [lines, guests]);
  const id = state.status === "saved" ? state.id : saved?.id ?? "";

  function chooseType(next: string) {
    setType(next);
    setLines((cur) => [...fromCatalogue(catalogue, next), ...cur.filter((l) => l.custom)]);
  }
  const update = (i: number, patch: Partial<BudgetLine>) => setLines((cur) => cur.map((l, j) => (j === i ? { ...l, ...patch } : l)));

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_20rem]">
      <div className="space-y-6">
        <section className="rounded-[1.75rem] bg-white p-6 shadow-sm ring-1 ring-plum-900/5 print:hidden sm:p-8">
          <fieldset>
            <legend className="label">What are you planning?</legend>
            <div className="mt-2 flex flex-wrap gap-2">
              {eventTypes.map((e) => (
                <button
                  key={e}
                  type="button"
                  aria-pressed={type === e}
                  onClick={() => chooseType(e)}
                  className={`inline-flex min-h-11 items-center rounded-full px-4 text-sm transition ${type === e ? "bg-plum-900 text-cream-50" : "bg-cream-50 text-plum-900 ring-1 ring-plum-900/15 hover:ring-plum-900/40"}`}
                >
                  {e}
                </button>
              ))}
            </div>
          </fieldset>
          <div className="mt-6 grid gap-5 sm:grid-cols-2">
            <label className="block">
              <span className="label">Number of guests</span>
              <input type="number" min={1} max={100000} value={guests} onChange={(e) => setGuests(Math.max(1, Math.min(100000, parseInt(e.target.value, 10) || 1)))} className="field" />
            </label>
            <label className="block">
              <span className="label">Budget name</span>
              <input value={title} onChange={(e) => setTitle(e.target.value)} maxLength={120} className="field" placeholder={`e.g. Our ${type.toLowerCase()} budget`} />
            </label>
          </div>
        </section>

        <section className="overflow-hidden rounded-[1.75rem] bg-white shadow-sm ring-1 ring-plum-900/5">
          <div className="hidden grid-cols-[2rem_1fr_9rem_10rem_4.5rem] gap-3 border-b border-plum-900/10 bg-cream-50 px-5 py-3 text-xs font-medium tracking-wide text-ink/65 uppercase md:grid">
            <span><span className="sr-only">Include</span></span>
            <span>What you need</span>
            <span className="text-right">Estimated price</span>
            <span className="text-right">Actual price</span>
            <span className="text-center">Paid</span>
          </div>
          <ul className="divide-y divide-plum-900/5">
            {lines.map((l, i) => {
              const est = estimateFor(l, guests);
              return (
                <li key={`${l.name}-${i}`} className={`grid grid-cols-[2rem_1fr] gap-x-3 gap-y-2 px-5 py-4 md:grid-cols-[2rem_1fr_9rem_10rem_4.5rem] md:items-center ${l.included ? "" : "opacity-55 print:hidden"}`}>
                  <input type="checkbox" checked={l.included} onChange={(e) => update(i, { included: e.target.checked })} aria-label={`Include ${l.name}`} className="h-5 w-5 accent-plum-800" />
                  <div className="min-w-0">
                    <p className="font-medium text-plum-900">{l.name}</p>
                    <p className="flex flex-wrap items-center gap-x-3 text-xs text-ink/60">
                      {l.basis === "per_guest" && <span>{formatNaira(l.unit)} per guest × {guests}</span>}
                      {l.category && (
                        <Link href={`/vendors?category=${encodeURIComponent(l.category)}`} className="inline-flex min-h-8 items-center gap-1 text-gold-700 hover:underline print:hidden">
                          <Search className="h-3 w-3" aria-hidden="true" /> Find {findLabel[l.category] ?? "vendors"}
                        </Link>
                      )}
                      {l.custom && (
                        <button type="button" onClick={() => setLines((cur) => cur.filter((_, j) => j !== i))} className="inline-flex min-h-8 items-center gap-1 text-red-800 hover:underline print:hidden">
                          <Trash2 className="h-3 w-3" aria-hidden="true" /> Remove
                        </button>
                      )}
                    </p>
                  </div>
                  <p className="col-start-2 text-sm md:col-start-auto md:text-right">
                    <span className="text-ink/60 md:hidden">Estimated: </span>
                    <span className="font-semibold text-plum-900">{formatNaira(est)}</span>
                  </p>
                  <label className="col-start-2 block md:col-start-auto">
                    <span className="sr-only">Actual price for {l.name}</span>
                    <input
                      inputMode="numeric"
                      value={l.actual != null ? l.actual.toLocaleString("en-NG") : ""}
                      onChange={(e) => update(i, { actual: toNum(e.target.value) })}
                      placeholder="₦ actual"
                      className="field py-2 text-right"
                    />
                  </label>
                  <label className="col-start-2 flex min-h-11 items-center gap-2 text-sm md:col-start-auto md:justify-center">
                    <input type="checkbox" checked={l.paid} onChange={(e) => update(i, { paid: e.target.checked })} className="h-5 w-5 accent-plum-800" />
                    <span className="md:sr-only">Paid</span>
                  </label>
                </li>
              );
            })}
          </ul>
          <form
            className="flex flex-wrap items-end gap-3 border-t border-plum-900/10 bg-cream-50 px-5 py-4 print:hidden"
            onSubmit={(e) => {
              e.preventDefault();
              if (!newName.trim()) return;
              setLines((cur) => [...cur, { name: newName.trim().slice(0, 80), category: null, basis: "fixed", unit: toNum(newEst) ?? 0, included: true, actual: null, paid: false, custom: true }]);
              setNewName("");
              setNewEst("");
            }}
          >
            <label className="block min-w-48 flex-1">
              <span className="label">Add something else</span>
              <input value={newName} onChange={(e) => setNewName(e.target.value)} maxLength={80} className="field py-2" placeholder="e.g. Makeup artist" />
            </label>
            <label className="block w-40">
              <span className="label">Estimated (₦)</span>
              <input value={newEst} onChange={(e) => setNewEst(e.target.value)} inputMode="numeric" className="field py-2" placeholder="50000" />
            </label>
            <button type="submit" className="btn-plum min-h-11 py-2">
              <Plus className="h-4 w-4" /> Add
            </button>
          </form>
        </section>
        <p className="text-xs text-ink/60">Estimated prices are YIN’s guide for Nigerian events. Enter the actual price once you have a quote.</p>
      </div>

      <aside className="lg:sticky lg:top-28 lg:self-start">
        <div className="rounded-[1.75rem] bg-plum-900 p-6 text-cream-50 shadow-lg print:bg-white print:text-ink print:shadow-none">
          <p className="text-xs font-medium tracking-[0.2em] text-gold-300 uppercase print:text-gold-700">{title || `${type} budget`}</p>
          <dl className="mt-4 space-y-3">
            <Row label="Estimated total" value={formatNaira(t.estimated)} big />
            <Row label="Actual so far" value={formatNaira(t.actual)} />
            <Row label="Paid" value={formatNaira(t.paid)} />
            <Row label="Left to pay" value={formatNaira(t.left)} />
          </dl>
          <p className="mt-4 text-xs text-cream-50/65 print:text-ink/60">
            {t.count} items · {guests} guests
          </p>

          <div className="mt-6 space-y-3 print:hidden">
            {signedIn ? (
              <form action={action}>
                <input type="hidden" name="id" value={id} />
                <input type="hidden" name="title" value={title || `${type} budget`} />
                <input type="hidden" name="event_type" value={type} />
                <input type="hidden" name="guests" value={guests} />
                <input type="hidden" name="lines" value={JSON.stringify(lines)} />
                <button type="submit" className="btn-gold w-full" disabled={pending}>
                  {pending && <Loader2 className="h-4 w-4 animate-spin" />}
                  {id ? "Save changes" : "Save to my account"}
                </button>
                <p aria-live="polite" className="mt-2 text-center text-sm">
                  {state.status === "saved" && (
                    <span className="inline-flex items-center gap-1.5 text-gold-300"><CheckCircle2 className="h-4 w-4" /> Saved</span>
                  )}
                  {state.status === "error" && <span className="text-red-200">{state.message}</span>}
                </p>
              </form>
            ) : (
              <Link href="/login?next=/plan" prefetch={false} className="btn-gold w-full">
                Sign in to save
              </Link>
            )}
            <button type="button" onClick={() => window.print()} className="btn-outline-light w-full">
              <Printer className="h-4 w-4" /> Print
            </button>
          </div>
        </div>
      </aside>
    </div>
  );
}

function Row({ label, value, big }: { label: string; value: string; big?: boolean }) {
  return (
    <div className="flex items-baseline justify-between gap-3 border-b border-white/10 pb-3 last:border-0 print:border-plum-900/10">
      <dt className="text-sm text-cream-50/80 print:text-ink/70">{label}</dt>
      <dd className={big ? "heading-display text-3xl text-gold-300 print:text-plum-900" : "font-semibold"}>{value}</dd>
    </div>
  );
}
