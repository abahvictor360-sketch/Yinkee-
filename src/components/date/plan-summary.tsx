import { Check } from "lucide-react";
import { categoryHint, groupOptions, type DatePlanView } from "@/lib/date-plan";
import { formatDateTime } from "@/lib/format";

/** Every option in a date plan, with the partner's picks marked. */
export function PlanSummary({ plan }: { plan: DatePlanView }) {
  const picked = new Set(Object.values(plan.choices).flat());
  const groups = groupOptions(plan.options);
  return (
    <div className="space-y-6">
      {plan.chosen_at ? (
        <div className="rounded-2xl bg-plum-900 px-5 py-4 text-cream-50" role="status">
          <p className="font-medium">
            {plan.chosen_by ?? "Your partner"} made their choices
            <span className="text-cream-50/70"> · {formatDateTime(plan.chosen_at)}</span>
          </p>
          {plan.partner_note && <p className="mt-2 text-sm text-cream-50/85 italic">“{plan.partner_note}”</p>}
        </div>
      ) : (
        <p className="rounded-2xl bg-gold-100 px-5 py-4 text-sm text-plum-900">No choices yet. Their picks will show here once they open the link and choose.</p>
      )}
      {groups.map((g) => (
        <section key={g.category} className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-plum-900/5">
          <h3 className="font-display text-xl font-semibold text-plum-900">{categoryHint[g.category].title}</h3>
          <ul className="mt-3 grid gap-2 sm:grid-cols-2">
            {g.items.map((o) => {
              const on = picked.has(o.id);
              return (
                <li
                  key={o.id}
                  className={`flex items-start gap-3 rounded-xl px-4 py-3 ${on ? "bg-plum-900 text-cream-50" : "bg-cream-50 text-ink ring-1 ring-plum-900/10"}`}
                >
                  <span className={`mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full ${on ? "bg-gold-300 text-plum-950" : "ring-1 ring-plum-900/20"}`} aria-hidden="true">
                    {on && <Check className="h-3.5 w-3.5" />}
                  </span>
                  <span>
                    <span className="block font-medium">
                      {o.label}
                      {on && <span className="sr-only"> (chosen)</span>}
                    </span>
                    {o.detail && <span className={`block text-sm ${on ? "text-cream-50/75" : "text-ink/65"}`}>{o.detail}</span>}
                  </span>
                </li>
              );
            })}
          </ul>
        </section>
      ))}
    </div>
  );
}
