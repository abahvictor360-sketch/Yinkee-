"use server";

import { revalidatePath, updateTag } from "next/cache";
import { getServerSupabase } from "@/lib/supabase/server";
import { requireAdmin } from "@/lib/auth";
import { budgetEventTypes, planningEvents } from "@/lib/settings";
import { planIds, vendorCategories } from "@/lib/vendors";

const str = (v: FormDataEntryValue | null, max = 200) => (typeof v === "string" ? v.trim().slice(0, max) : "");
const naira = (v: FormDataEntryValue | null) => {
  const n = parseInt(str(v, 15).replace(/[^\d]/g, ""), 10);
  return Number.isFinite(n) && n >= 0 && n <= 100000000 ? n : null;
};

export type SettingsSaveState = { status: "idle" } | { status: "saved"; at: number } | { status: "error"; message: string; at: number };

async function saveSetting(key: string, value: Record<string, number>): Promise<SettingsSaveState> {
  const at = Date.now();
  await requireAdmin();
  const supabase = await getServerSupabase();
  if (!supabase) return { status: "error", message: "The database is not connected yet.", at };
  const { error } = await supabase.from("site_settings").upsert({ key, value, updated_at: new Date().toISOString() });
  if (error) return { status: "error", message: "We couldn’t save these prices.", at };
  updateTag("settings");
  revalidatePath("/admin/settings");
  return { status: "saved", at };
}

export async function savePlanningFees(_prev: SettingsSaveState, formData: FormData): Promise<SettingsSaveState> {
  const value: Record<string, number> = {};
  for (const e of planningEvents) {
    const n = naira(formData.get(e));
    if (n === null) return { status: "error", message: `Enter a price for ${e}.`, at: Date.now() };
    value[e] = n;
  }
  return saveSetting("planning_fees", value);
}

export async function saveVendorPrices(_prev: SettingsSaveState, formData: FormData): Promise<SettingsSaveState> {
  const value: Record<string, number> = {};
  for (const p of planIds) {
    const n = naira(formData.get(p));
    if (n === null) return { status: "error", message: "Enter a price for every plan.", at: Date.now() };
    value[p] = n;
  }
  return saveSetting("vendor_plan_prices", value);
}

export async function saveBudgetItem(formData: FormData) {
  await requireAdmin();
  const supabase = await getServerSupabase();
  if (!supabase) return;
  const id = str(formData.get("id"), 36);
  const name = str(formData.get("name"), 80);
  const estimate = naira(formData.get("estimate"));
  if (name.length < 2 || estimate === null) return;
  const category = str(formData.get("vendor_category"), 40);
  const types = formData.getAll("event_types").map(String).filter((t) => (budgetEventTypes as readonly string[]).includes(t));
  const row = {
    name,
    estimate,
    basis: formData.get("basis") === "per_guest" ? "per_guest" : "fixed",
    vendor_category: (vendorCategories as readonly string[]).includes(category) ? category : null,
    event_types: types,
    position: Math.max(0, Math.min(999, parseInt(str(formData.get("position"), 4), 10) || 0)),
    active: formData.get("active") === "on",
  };
  if (/^[0-9a-f-]{36}$/.test(id)) await supabase.from("budget_items").update(row).eq("id", id);
  else await supabase.from("budget_items").insert(row);
  updateTag("budget-items");
  revalidatePath("/admin/settings");
}

export async function deleteBudgetItem(formData: FormData) {
  await requireAdmin();
  const supabase = await getServerSupabase();
  const id = str(formData.get("id"), 36);
  if (supabase && /^[0-9a-f-]{36}$/.test(id)) await supabase.from("budget_items").delete().eq("id", id);
  updateTag("budget-items");
  revalidatePath("/admin/settings");
}

export async function savePaymentAccount(_prev: SettingsSaveState, formData: FormData): Promise<SettingsSaveState> {
  const at = Date.now();
  await requireAdmin();
  const bank = str(formData.get("bank"), 80);
  const name = str(formData.get("name"), 120);
  const number = str(formData.get("number"), 20).replace(/\s/g, "");
  if (number && !/^\d{10}$/.test(number)) return { status: "error", message: "Enter a 10-digit account number.", at };
  const supabase = await getServerSupabase();
  if (!supabase) return { status: "error", message: "The database is not connected yet.", at };
  const { error } = await supabase.from("site_settings").upsert({ key: "payment_account", value: { bank, name, number }, updated_at: new Date().toISOString() });
  if (error) return { status: "error", message: "We couldn’t save the account.", at };
  updateTag("settings");
  revalidatePath("/admin/settings");
  return { status: "saved", at };
}
