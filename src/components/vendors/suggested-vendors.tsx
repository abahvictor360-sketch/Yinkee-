import Link from "next/link";
import { getSupabase } from "@/lib/supabase/server";
import { byVisibility } from "@/lib/vendors";
import { VendorCard, type VendorCardData } from "./vendor-card";

/** Featured and Premium vendors, nearest city first. Renders nothing when there are none. */
export async function SuggestedVendors({ city, limit = 3, plans = ["featured", "premium"], heading, dark }: { city?: string | null; limit?: number; plans?: string[]; heading: string; dark?: boolean }) {
  const supabase = getSupabase();
  if (!supabase) return null;
  const { data } = await supabase
    .from("vendors")
    .select("slug, business_name, category, city, cover_url, starting_price, plan")
    .eq("status", "approved")
    .in("plan", plans)
    .order("created_at", { ascending: false })
    .limit(40);
  const all = byVisibility((data ?? []) as VendorCardData[]);
  if (!all.length) return null;
  const near = city ? all.filter((v) => v.city.toLowerCase().includes(city.toLowerCase().trim())) : [];
  const picks = [...near, ...all.filter((v) => !near.includes(v))].slice(0, limit);

  return (
    <section className={dark ? "" : "mt-10"}>
      <div className="mb-4 flex flex-wrap items-baseline justify-between gap-3">
        <h2 className={`heading-display text-3xl ${dark ? "text-gold-300" : "text-plum-900"}`}>{heading}</h2>
        <Link href="/vendors" className={`text-sm font-medium underline-offset-4 hover:underline ${dark ? "text-cream-50/85" : "text-gold-700"}`}>
          See all vendors
        </Link>
      </div>
      <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {picks.map((v) => (
          <li key={v.slug}><VendorCard v={v} compact /></li>
        ))}
      </ul>
    </section>
  );
}
