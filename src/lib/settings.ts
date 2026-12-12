import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { getSupabase } from "./supabase/server";
import type { PlanId } from "./vendors";

export const planningEvents = ["Birthday", "Date", "Wedding", "Naming ceremony", "Burial", "Other"] as const;
export type PlanningEvent = (typeof planningEvents)[number];

export type Pricing = {
  planningFees: Record<PlanningEvent, number>;
  vendorPlanPrices: Record<PlanId, number>;
};

export const defaultPricing: Pricing = {
  planningFees: { Birthday: 3000, Date: 15000, Wedding: 25000, "Naming ceremony": 10000, Burial: 30000, Other: 3000 },
  vendorPlanPrices: { starter: 30000, featured: 60000, premium: 100000 },
};

const num = (v: unknown, fallback: number) => (typeof v === "number" && Number.isFinite(v) && v >= 0 ? Math.round(v) : fallback);

/** Prices set in the admin dashboard. Cached; admin saves refresh the "settings" tag. */
export async function getPricing(): Promise<Pricing> {
  "use cache";
  cacheTag("settings");
  cacheLife("days");
  const supabase = getSupabase();
  if (!supabase) return defaultPricing;
  const { data } = await supabase.from("site_settings").select("key, value").in("key", ["planning_fees", "vendor_plan_prices"]);
  const get = (k: string) => (data?.find((r) => r.key === k)?.value ?? {}) as Record<string, unknown>;
  const fees = get("planning_fees");
  const plans = get("vendor_plan_prices");
  return {
    planningFees: Object.fromEntries(planningEvents.map((e) => [e, num(fees[e], defaultPricing.planningFees[e])])) as Pricing["planningFees"],
    vendorPlanPrices: {
      starter: num(plans.starter, defaultPricing.vendorPlanPrices.starter),
      featured: num(plans.featured, defaultPricing.vendorPlanPrices.featured),
      premium: num(plans.premium, defaultPricing.vendorPlanPrices.premium),
    },
  };
}

export type BudgetItem = {
  id: string;
  name: string;
  vendor_category: string | null;
  basis: "fixed" | "per_guest";
  estimate: number;
  event_types: string[];
  position: number;
  active: boolean;
};

export const budgetEventTypes = ["Wedding", "Birthday", "Naming ceremony", "Burial", "Date", "Other"] as const;

/** The active budget catalogue. Cached; admin edits refresh the "budget-items" tag. */
export async function getBudgetItems(): Promise<BudgetItem[]> {
  "use cache";
  cacheTag("budget-items");
  cacheLife("days");
  const supabase = getSupabase();
  if (!supabase) return [];
  const { data } = await supabase
    .from("budget_items")
    .select("id, name, vendor_category, basis, estimate, event_types, position, active")
    .eq("active", true)
    .order("position");
  return (data ?? []) as BudgetItem[];
}

/** The fee a host pays to make an event page live, by event type. */
export function eventFee(type: string, fees: Pricing["planningFees"]) {
  const key: PlanningEvent = type === "Child naming" ? "Naming ceremony" : (planningEvents as readonly string[]).includes(type) ? (type as PlanningEvent) : "Other";
  return fees[key];
}

export type PaymentAccount = { bank: string; name: string; number: string };

/** YIN's own bank account for transfers, set in admin settings. Null until set. */
export async function getPaymentAccount(): Promise<PaymentAccount | null> {
  "use cache";
  cacheTag("settings");
  cacheLife("days");
  const supabase = getSupabase();
  if (!supabase) return null;
  const { data } = await supabase.from("site_settings").select("value").eq("key", "payment_account").maybeSingle();
  const v = (data?.value ?? {}) as Record<string, unknown>;
  const s = (k: string) => (typeof v[k] === "string" ? (v[k] as string) : "");
  return s("bank") && s("number") ? { bank: s("bank"), name: s("name"), number: s("number") } : null;
}
