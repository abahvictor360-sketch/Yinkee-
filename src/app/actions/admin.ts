"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth";
import { getServerSupabase } from "@/lib/supabase/server";

const QUOTE_STATUSES = ["new", "contacted", "booked", "closed"] as const;
const str = (v: FormDataEntryValue | null, max = 60) => (typeof v === "string" ? v.trim().slice(0, max) : "");

export async function updateQuoteStatus(formData: FormData) {
  await requireAdmin();
  const supabase = await getServerSupabase();
  const id = str(formData.get("id"));
  const status = str(formData.get("status"));
  if (!supabase || !id || !(QUOTE_STATUSES as readonly string[]).includes(status)) return;
  const { error } = await supabase.from("quote_requests").update({ status }).eq("id", id);
  if (error) console.error("update quote status failed", error);
  revalidatePath("/admin");
}

export async function setUserRole(formData: FormData) {
  const me = await requireAdmin();
  const supabase = await getServerSupabase();
  const id = str(formData.get("id"));
  const role = str(formData.get("role"));
  if (!supabase || !id || (role !== "host" && role !== "admin") || id === me.id) return;
  // The database function re-checks that the caller is an admin.
  const { error } = await supabase.rpc("set_user_role", { target: id, new_role: role });
  if (error) console.error("set user role failed", error);
  revalidatePath("/admin");
}
