"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getServerSupabase } from "@/lib/supabase/server";
import { requireProfile } from "@/lib/auth";
import { cleanLines } from "@/lib/budget";

const str = (v: FormDataEntryValue | null, max = 200) => (typeof v === "string" ? v.trim().slice(0, max) : "");

export type BudgetState = { status: "idle" } | { status: "saved"; id: string; at: number } | { status: "error"; message: string; at: number };

export async function saveBudget(_prev: BudgetState, formData: FormData): Promise<BudgetState> {
  const at = Date.now();
  const id = str(formData.get("id"), 36);
  const profile = await requireProfile("/plan");
  const supabase = await getServerSupabase();
  if (!supabase) return { status: "error", message: "The database is not connected yet.", at };

  const title = str(formData.get("title"), 120) || "My event budget";
  const eventType = str(formData.get("event_type"), 40) || "Other";
  const guests = Math.min(100000, Math.max(1, parseInt(str(formData.get("guests"), 6), 10) || 1));
  let lines;
  try {
    lines = cleanLines(JSON.parse(str(formData.get("lines"), 60000)));
  } catch {
    return { status: "error", message: "Something went wrong. Please try again.", at };
  }
  if (title.length < 2) return { status: "error", message: "Give your budget a name.", at };

  const row = { title, event_type: eventType, guests, lines, updated_at: new Date().toISOString() };
  if (id && /^[0-9a-f-]{36}$/.test(id)) {
    const { data, error } = await supabase.from("budgets").update(row).eq("id", id).select("id");
    if (error || !data?.length) return { status: "error", message: "We couldn’t save your budget.", at };
    revalidatePath("/dashboard/budgets");
    return { status: "saved", id, at };
  }
  const { data, error } = await supabase.from("budgets").insert({ ...row, owner_id: profile.id }).select("id").single();
  if (error || !data) return { status: "error", message: "We couldn’t save your budget.", at };
  revalidatePath("/dashboard/budgets");
  return { status: "saved", id: data.id as string, at };
}

export async function deleteBudget(formData: FormData) {
  const id = str(formData.get("id"), 36);
  await requireProfile("/dashboard/budgets");
  const supabase = await getServerSupabase();
  if (supabase && /^[0-9a-f-]{36}$/.test(id)) await supabase.from("budgets").delete().eq("id", id);
  revalidatePath("/dashboard/budgets");
  redirect("/dashboard/budgets");
}
