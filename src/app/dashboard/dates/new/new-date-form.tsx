"use client";

import { useActionState, useEffect, useState } from "react";
import { Loader2, Plus, X } from "lucide-react";
import { createDatePlan, type CreatePlanState, type PlanValues } from "@/app/actions/date-plans";
import { categoryHint, dateCategories, type DateCategory } from "@/lib/date-plan";

export function NewDateForm() {
  const [state, action, pending] = useActionState(createDatePlan, { status: "idle" } as CreatePlanState);
  const err = state.status === "error" ? state : null;

  useEffect(() => {
    if (err) document.getElementById("date-error")?.focus();
  }, [err]);

  return (
    <form key={err?.attempt ?? 0} action={action} noValidate className="mt-8 space-y-8">
      {err && (
        <p id="date-error" tabIndex={-1} role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-800 outline-none">
          {err.message}
        </p>
      )}
      <Fields values={err?.values} />
      <button type="submit" className="btn-gold w-full sm:w-auto" disabled={pending}>
        {pending && <Loader2 className="h-4 w-4 animate-spin" />}
        Create date plan
      </button>
    </form>
  );
}

type Row = { key: number; label: string; detail: string };
let nextKey = 1;
const emptyRow = (): Row => ({ key: nextKey++, label: "", detail: "" });

function Fields({ values }: { values?: PlanValues }) {
  const [rows, setRows] = useState<Record<DateCategory, Row[]>>(() => {
    const init = {} as Record<DateCategory, Row[]>;
    for (const c of dateCategories) {
      const saved = values?.options.filter((o) => o.category === c).map((o) => ({ key: nextKey++, label: o.label, detail: o.detail })) ?? [];
      init[c] = saved.length ? saved : [emptyRow()];
    }
    return init;
  });

  return (
    <>
      <section className="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-plum-900/5 sm:p-8">
        <h2 className="heading-display text-2xl text-plum-900">The date</h2>
        <div className="mt-5 grid gap-5 sm:grid-cols-2">
          <label className="block sm:col-span-2">
            <span className="label">Name your date</span>
            <input name="title" className="field" defaultValue={values?.title} placeholder="e.g. Our anniversary getaway" required maxLength={120} />
          </label>
          <label className="block">
            <span className="label">Your partner’s name</span>
            <input name="partner" className="field" defaultValue={values?.partner} placeholder="e.g. Blessing" maxLength={80} />
          </label>
          <label className="block">
            <span className="label">Proposed date (optional)</span>
            <input name="date" type="date" className="field" defaultValue={values?.date} />
          </label>
          <label className="block sm:col-span-2">
            <span className="label">A note for them (optional)</span>
            <textarea name="message" rows={3} className="field" defaultValue={values?.message} placeholder="e.g. Pick what you like and I’ll handle the rest." maxLength={1000} />
          </label>
        </div>
      </section>

      <section className="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-plum-900/5 sm:p-8">
        <h2 className="heading-display text-2xl text-plum-900">Options to choose from</h2>
        <p className="mt-2 text-sm text-ink/70">
          Add the choices your partner can pick from. They pick one country, city, hotel and restaurant, and as many places as they like. Leave a category empty to skip it.
        </p>
        <div className="mt-6 space-y-8">
          {dateCategories.map((c) => {
            const hint = categoryHint[c];
            return (
              <fieldset key={c}>
                <legend className="font-display text-xl font-semibold text-plum-900">{hint.title}</legend>
                <ul className="mt-3 space-y-3">
                  {rows[c].map((r, i) => (
                    <li key={r.key} className="grid gap-2 sm:grid-cols-[1fr_1fr_auto]">
                      <input name={`opt-${c}`} defaultValue={r.label} className="field" placeholder={hint.ph} aria-label={`${hint.title} option ${i + 1}`} maxLength={120} />
                      <input name={`det-${c}`} defaultValue={r.detail} className="field" placeholder={hint.detailPh} aria-label={`${hint.title} option ${i + 1} details`} maxLength={300} />
                      <button
                        type="button"
                        aria-label={`Remove ${hint.title} option ${i + 1}`}
                        className="grid h-11 w-11 place-items-center justify-self-end rounded-full text-ink/60 hover:bg-plum-900/5 hover:text-plum-900"
                        onClick={() => setRows((s) => ({ ...s, [c]: s[c].length > 1 ? s[c].filter((x) => x.key !== r.key) : [emptyRow()] }))}
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </li>
                  ))}
                </ul>
                {rows[c].length < 8 && (
                  <button
                    type="button"
                    className="mt-3 inline-flex min-h-11 items-center gap-2 text-sm font-medium text-gold-700 hover:text-plum-900"
                    onClick={() => setRows((s) => ({ ...s, [c]: [...s[c], emptyRow()] }))}
                  >
                    <Plus className="h-4 w-4" /> Add another {c === "Places" ? "place" : c.toLowerCase()}
                  </button>
                )}
              </fieldset>
            );
          })}
        </div>
      </section>
    </>
  );
}
