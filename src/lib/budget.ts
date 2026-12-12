export type BudgetLine = {
  name: string;
  category: string | null;
  basis: "fixed" | "per_guest";
  /** YIN's estimate: the whole price, or the price per guest. */
  unit: number;
  included: boolean;
  /** What the host actually pays, once they know it. */
  actual: number | null;
  paid: boolean;
  custom?: boolean;
};

export const estimateFor = (l: Pick<BudgetLine, "basis" | "unit">, guests: number) => (l.basis === "per_guest" ? l.unit * guests : l.unit);

export function totals(lines: BudgetLine[], guests: number) {
  const on = lines.filter((l) => l.included);
  const estimated = on.reduce((n, l) => n + estimateFor(l, guests), 0);
  const actual = on.reduce((n, l) => n + (l.actual ?? 0), 0);
  const paid = on.filter((l) => l.paid).reduce((n, l) => n + (l.actual ?? estimateFor(l, guests)), 0);
  const expected = on.reduce((n, l) => n + (l.actual ?? estimateFor(l, guests)), 0);
  return { estimated, actual, paid, expected, left: Math.max(0, expected - paid), count: on.length };
}

const clampInt = (v: unknown, max = 100000000) => {
  const n = typeof v === "number" ? v : typeof v === "string" ? parseInt(v, 10) : NaN;
  return Number.isFinite(n) && n >= 0 ? Math.min(max, Math.round(n)) : null;
};

/** Keeps only well-formed lines; used on the server before saving. */
export function cleanLines(raw: unknown): BudgetLine[] {
  if (!Array.isArray(raw)) return [];
  return raw.slice(0, 80).flatMap((r): BudgetLine[] => {
    if (!r || typeof r !== "object") return [];
    const o = r as Record<string, unknown>;
    const name = typeof o.name === "string" ? o.name.trim().slice(0, 80) : "";
    if (name.length < 1) return [];
    return [
      {
        name,
        category: typeof o.category === "string" ? o.category.slice(0, 40) : null,
        basis: o.basis === "per_guest" ? "per_guest" : "fixed",
        unit: clampInt(o.unit) ?? 0,
        included: o.included !== false,
        actual: clampInt(o.actual),
        paid: o.paid === true,
        custom: o.custom === true || undefined,
      },
    ];
  });
}
