export function PageTitle({ kicker, title, children }: { kicker?: string; title: string; children?: React.ReactNode }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-4">
      <div>
        {kicker && <p className="text-xs font-medium tracking-[0.2em] text-gold-700 uppercase">{kicker}</p>}
        <h1 className="heading-display mt-2 text-4xl text-plum-900 sm:text-5xl">{title}</h1>
      </div>
      {children && <div className="flex flex-wrap gap-3">{children}</div>}
    </div>
  );
}

export function Stats({ items }: { items: { v: string | number; l: string }[] }) {
  return (
    <dl className="mt-8 grid grid-cols-2 gap-4 lg:grid-cols-4">
      {items.map((s) => (
        <div key={s.l} className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-plum-900/5">
          <dt className="text-sm text-ink/65">{s.l}</dt>
          <dd className="mt-1 font-display text-3xl font-semibold text-plum-900">{s.v}</dd>
        </div>
      ))}
    </dl>
  );
}

export function Panel({ title, id, children, action }: { title: string; id?: string; children: React.ReactNode; action?: React.ReactNode }) {
  return (
    <section id={id} className="mt-10 scroll-mt-8">
      <div className="mb-4 flex flex-wrap items-baseline justify-between gap-3">
        <h2 className="heading-display text-3xl text-plum-900">{title}</h2>
        {action}
      </div>
      <div className="overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-plum-900/5">{children}</div>
    </section>
  );
}

export function Table({ head, children, empty }: { head: string[]; children: React.ReactNode; empty?: string }) {
  const hasRows = Array.isArray(children) ? children.length > 0 : Boolean(children);
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left text-sm">
        <thead className="border-b border-plum-900/10 bg-cream-50 text-xs tracking-wide text-ink/65 uppercase">
          <tr>
            {head.map((h, i) => (
              <th key={`${h}-${i}`} scope="col" className="px-5 py-3 font-medium whitespace-nowrap">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-plum-900/5">{children}</tbody>
      </table>
      {!hasRows && empty && <p className="px-5 py-10 text-center text-sm text-ink/65">{empty}</p>}
    </div>
  );
}

export function Tag({ tone = "neutral", children }: { tone?: "accent" | "neutral" | "outline"; children: React.ReactNode }) {
  const cls =
    tone === "accent"
      ? "bg-plum-900 text-cream-50"
      : tone === "outline"
        ? "border border-plum-900/30 text-plum-900"
        : "bg-gold-100 text-plum-900";
  return <span className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium whitespace-nowrap ${cls}`}>{children}</span>;
}

export function Loading() {
  return (
    <div className="animate-pulse space-y-6" aria-busy="true" aria-label="Loading">
      <div className="h-10 w-64 rounded-xl bg-plum-900/10" />
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="h-24 rounded-2xl bg-plum-900/5" />
        ))}
      </div>
      <div className="h-64 rounded-2xl bg-plum-900/5" />
    </div>
  );
}
