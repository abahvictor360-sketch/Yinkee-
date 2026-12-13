"use server";

import { getSupabase } from "@/lib/supabase/server";

/** Add a batch of Celebrate taps and return the page's new total (null on sample or unpaid pages). */
export async function celebrate(slug: string, taps: number): Promise<number | null> {
  if (typeof slug !== "string" || !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug) || slug.length > 80) return null;
  const n = Math.min(25, Math.max(0, Math.floor(Number(taps) || 0)));
  const supabase = getSupabase();
  if (!supabase || !n) return null;
  const { data, error } = await supabase.rpc("celebrate", { p_slug: slug, p_taps: n });
  if (error) {
    console.error("celebrate failed", error);
    return null;
  }
  return typeof data === "number" || typeof data === "string" ? Number(data) : null;
}
