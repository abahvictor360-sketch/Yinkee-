import { Suspense } from "react";
import { CheckCircle2, CircleAlert } from "lucide-react";
import { Loading, PageTitle, Panel, Stats } from "@/components/dashboard/ui";
import { requireAdmin } from "@/lib/auth";
import { getServerSupabase } from "@/lib/supabase/server";
import { budgetEventTypes, getPaymentAccount, getPricing, planningEvents, type BudgetItem } from "@/lib/settings";
import { planIds, vendorCategories, vendorPlans } from "@/lib/vendors";
import { smsConfigured, smsProviderName } from "@/lib/sms";
import { adminConfigured } from "@/lib/supabase/admin";
import { deleteBudgetItem, saveBudgetItem } from "@/app/actions/admin-settings";
import { paystackConfigured } from "@/lib/paystack";
import { flutterwaveConfigured } from "@/lib/flutterwave";
import { PaymentAccountForm, PlanningFeesForm, VendorPricesForm } from "./price-forms";

export default function AdminSettingsPage() {
  return (
    <Suspense fallback={<Loading />}>
      <AdminSettings />
    </Suspense>
  );
}

const count = async (q: PromiseLike<{ count: number | null }>) => (await q).count ?? 0;

async function AdminSettings() {
  await requireAdmin();
  const supabase = await getServerSupabase();
  if (!supabase) return null;

  const [pricing, account, itemsRes, datePlans, dateChosen, reminders, autoEvents, enquiries, budgets, vendorsLive] = await Promise.all([
    getPricing(),
    getPaymentAccount(),
    supabase.from("budget_items").select("id, name, vendor_category, basis, estimate, event_types, position, active").order("position"),
    count(supabase.from("date_plans").select("*", { count: "exact", head: true })),
    count(supabase.from("date_plans").select("*", { count: "exact", head: true }).not("chosen_at", "is", null)),
    count(supabase.from("reminder_sends").select("*", { count: "exact", head: true }).eq("status", "sent")),
    count(supabase.from("events").select("*", { count: "exact", head: true }).eq("reminder_auto", true)),
    count(supabase.from("vendor_enquiries").select("*", { count: "exact", head: true })),
    count(supabase.from("budgets").select("*", { count: "exact", head: true })),
    count(supabase.from("vendors").select("*", { count: "exact", head: true }).eq("status", "approved")),
  ]);
  const items = (itemsRes.data ?? []) as BudgetItem[];
  const checks = [
    { ok: smsConfigured, label: "SMS service", detail: smsConfigured ? `${smsProviderName} connected` : "Not connected. Add TERMII_API_KEY in Vercel to send SMS reminders." },
    { ok: adminConfigured, label: "Database secret key", detail: adminConfigured ? "Set" : "Not set. Add SUPABASE_SECRET_KEY in Vercel so automatic reminders can run." },
    { ok: Boolean(process.env.CRON_SECRET), label: "Daily reminder job", detail: process.env.CRON_SECRET ? "Scheduled for 8am Lagos time" : "CRON_SECRET is not set" },
    (() => {
      const providers = [paystackConfigured && "Paystack", flutterwaveConfigured && "Flutterwave"].filter(Boolean).join(" and ");
      return {
        ok: Boolean(providers) && adminConfigured,
        label: "Online payments",
        detail: providers
          ? adminConfigured ? `${providers} connected` : `${providers} key set. Also add SUPABASE_SECRET_KEY so paid events go live by themselves.`
          : "Not connected. Add PAYSTACK_SECRET_KEY or FLUTTERWAVE_SECRET_KEY in Vercel to take card payments. Hosts can still pay by transfer.",
      };
    })(),
  ];

  return (
    <>
      <PageTitle kicker="Admin" title="Settings" />
      <nav aria-label="Settings sections" className="mt-6 flex flex-wrap gap-2">
        {[["#activity", "Features"], ["#planning-fees", "Planning fees"], ["#payment-account", "Bank account"], ["#vendor-prices", "Vendor plans"], ["#budget-items", "Budget items"]].map(([href, label]) => (
          <a key={href} href={href} className="inline-flex min-h-11 items-center rounded-full border border-plum-900/25 px-4 text-sm text-plum-900 hover:border-plum-900">{label}</a>
        ))}
      </nav>

      <section id="activity" className="scroll-mt-8">
        <Stats
          items={[
            { v: `${dateChosen}/${datePlans}`, l: "Date plans chosen / created" },
            { v: reminders, l: `Reminders sent · ${autoEvents} events on automatic` },
            { v: `${enquiries}`, l: `Vendor enquiries · ${vendorsLive} vendors live` },
            { v: budgets, l: "Budgets saved" },
          ]}
        />
        <ul className="mt-6 grid gap-3 md:grid-cols-2 xl:grid-cols-4">
          {checks.map((c) => (
            <li key={c.label} className="flex items-start gap-3 rounded-2xl bg-white p-4 shadow-sm ring-1 ring-plum-900/5">
              {c.ok ? <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-gold-600" aria-hidden="true" /> : <CircleAlert className="mt-0.5 h-5 w-5 shrink-0 text-red-700" aria-hidden="true" />}
              <div>
                <p className="font-medium text-plum-900">{c.label}</p>
                <p className="text-sm text-ink/70">{c.detail}</p>
              </div>
            </li>
          ))}
        </ul>
      </section>

      <Panel title="Planning fees (per event)" id="planning-fees">
        <PlanningFeesForm fields={planningEvents.map((e) => ({ name: e, label: e, value: pricing.planningFees[e] }))} />
      </Panel>

      <Panel title="Bank account for event fees" id="payment-account">
        <PaymentAccountForm account={account} />
      </Panel>

      <Panel title="Vendor plan prices" id="vendor-prices">
        <VendorPricesForm fields={planIds.map((p) => ({ name: p, label: vendorPlans[p].name, value: pricing.vendorPlanPrices[p] }))} />
      </Panel>

      <Panel title="Budget items" id="budget-items">
        <p className="border-b border-plum-900/10 px-5 py-3 text-sm text-ink/70">
          These fill the budget planner. “Per guest” prices are multiplied by the number of guests. Untick “Show” to hide an item.
        </p>
        <ul className="divide-y divide-plum-900/5">
          {items.map((it) => (
            <li key={it.id} className="px-5 py-4">
              <ItemForm item={it} />
            </li>
          ))}
          <li className="bg-cream-50 px-5 py-4">
            <p className="mb-3 font-medium text-plum-900">Add an item</p>
            <ItemForm />
          </li>
        </ul>
      </Panel>
    </>
  );
}

function ItemForm({ item }: { item?: BudgetItem }) {
  const id = item?.id ?? "new";
  return (
    <div className="flex flex-wrap items-end gap-3">
      <form action={saveBudgetItem} className="contents">
        {item && <input type="hidden" name="id" value={item.id} />}
        <label className="block w-56">
          <span className="label">Item</span>
          <input name="name" defaultValue={item?.name} required maxLength={80} className="field py-2" placeholder="e.g. Makeup artist" />
        </label>
        <label className="block w-36">
          <span className="label">Estimate (₦)</span>
          <input name="estimate" defaultValue={item?.estimate} required inputMode="numeric" className="field py-2" />
        </label>
        <label className="block w-32">
          <span className="label">Price is</span>
          <select name="basis" defaultValue={item?.basis ?? "fixed"} className="field py-2">
            <option value="fixed">Total</option>
            <option value="per_guest">Per guest</option>
          </select>
        </label>
        <label className="block w-48">
          <span className="label">Vendor link</span>
          <select name="vendor_category" defaultValue={item?.vendor_category ?? ""} className="field py-2">
            <option value="">None</option>
            {vendorCategories.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
        </label>
        <label className="block w-20">
          <span className="label">Order</span>
          <input name="position" type="number" defaultValue={item?.position ?? 50} className="field py-2" />
        </label>
        <fieldset className="w-full">
          <legend className="label">Shown for</legend>
          <div className="flex flex-wrap gap-x-4 gap-y-1">
            {budgetEventTypes.map((t) => (
              <label key={t} className="flex min-h-9 items-center gap-2 text-sm">
                <input type="checkbox" name="event_types" value={t} defaultChecked={item ? item.event_types.includes(t) : true} className="h-4 w-4 accent-plum-800" />
                {t}
              </label>
            ))}
            <label className="flex min-h-9 items-center gap-2 text-sm font-medium">
              <input type="checkbox" name="active" defaultChecked={item?.active ?? true} className="h-4 w-4 accent-plum-800" />
              Show
            </label>
          </div>
        </fieldset>
        <button type="submit" className="btn-plum min-h-11 py-2" aria-label={item ? `Save ${item.name}` : "Add item"}>
          {item ? "Save" : "Add item"}
        </button>
      </form>
      {item && (
        <form action={deleteBudgetItem}>
          <input type="hidden" name="id" value={item.id} />
          <button type="submit" className="inline-flex min-h-11 items-center text-sm text-red-800 hover:underline" aria-label={`Delete ${item.name}`} id={`del-${id}`}>
            Delete
          </button>
        </form>
      )}
    </div>
  );
}
