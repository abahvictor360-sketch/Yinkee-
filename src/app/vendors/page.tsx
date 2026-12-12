import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Search, Store } from "lucide-react";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { VendorCard, type VendorCardData } from "@/components/vendors/vendor-card";
import { getSupabase } from "@/lib/supabase/server";
import { byVisibility, vendorCategories } from "@/lib/vendors";

export const metadata: Metadata = {
  title: "Vendors & venues",
  description: "Find cake makers, event planners, MCs, DJs, surprise planners and more for your event.",
};

export default function VendorsPage({ searchParams }: PageProps<"/vendors">) {
  return (
    <>
      <SiteHeader />
      <main className="min-h-dvh bg-cream-100">
        <section className="bg-gradient-to-b from-plum-950 to-plum-900 px-5 pt-32 pb-16 text-center sm:pt-40">
          <p className="eyebrow justify-center text-gold-300">Vendors & venues</p>
          <h1 className="heading-display mx-auto mt-5 max-w-3xl text-5xl text-gold-300 italic sm:text-6xl">Find the right people for your event</h1>
          <p className="mx-auto mt-4 max-w-xl text-cream-50/80">Cakes, planners, MCs, DJs, surprise planners and more. Message them directly.</p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link href="/dashboard/vendor" prefetch={false} className="btn-gold">
              <Store className="h-4 w-4" /> Register as a vendor
            </Link>
            <Link href="/vendors/pricing" className="btn-outline-light">
              Vendor plans
            </Link>
          </div>
        </section>
        <Suspense fallback={<div className="mx-auto h-96 max-w-7xl" />}>
          <Directory searchParams={searchParams} />
        </Suspense>
      </main>
      <SiteFooter />
    </>
  );
}

async function Directory({ searchParams }: Pick<PageProps<"/vendors">, "searchParams">) {
  const sp = await searchParams;
  const category = typeof sp.category === "string" && (vendorCategories as readonly string[]).includes(sp.category) ? sp.category : "";
  const city = typeof sp.city === "string" ? sp.city.trim().slice(0, 60) : "";

  const supabase = getSupabase();
  let query = supabase
    ?.from("vendors")
    .select("slug, business_name, category, city, cover_url, starting_price, plan")
    .eq("status", "approved")
    .order("created_at", { ascending: false })
    .limit(120);
  if (query && category) query = query.eq("category", category);
  if (query && city) query = query.ilike("city", `%${city.replace(/[%_\\]/g, "")}%`);
  const { data } = query ? await query : { data: [] };
  const vendors = byVisibility((data ?? []) as VendorCardData[]);

  const chip = (active: boolean) =>
    `inline-flex min-h-11 items-center rounded-full px-4 text-sm transition ${active ? "bg-plum-900 text-cream-50" : "bg-white text-plum-900 ring-1 ring-plum-900/15 hover:ring-plum-900/40"}`;
  const href = (c: string) => {
    const q = new URLSearchParams();
    if (c) q.set("category", c);
    if (city) q.set("city", city);
    const s = q.toString();
    return s ? `/vendors?${s}` : "/vendors";
  };

  return (
    <section className="mx-auto max-w-7xl px-5 py-12 sm:px-8">
      <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
        <nav aria-label="Vendor categories" className="flex flex-wrap gap-2">
          <Link href={href("")} className={chip(!category)} aria-current={!category ? "page" : undefined}>All</Link>
          {vendorCategories.map((c) => (
            <Link key={c} href={href(c)} className={chip(category === c)} aria-current={category === c ? "page" : undefined}>{c}</Link>
          ))}
        </nav>
        <form action="/vendors" className="flex w-full gap-2 lg:w-80" role="search">
          {category && <input type="hidden" name="category" value={category} />}
          <label className="sr-only" htmlFor="vendor-city">City</label>
          <input id="vendor-city" name="city" defaultValue={city} placeholder="City, e.g. Lagos" className="field" />
          <button type="submit" aria-label="Search by city" className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-plum-800 text-cream-50 hover:bg-plum-700">
            <Search className="h-5 w-5" />
          </button>
        </form>
      </div>

      {vendors.length === 0 ? (
        <div className="mt-10 rounded-[2rem] bg-white p-10 text-center shadow-sm ring-1 ring-plum-900/5">
          <Store className="mx-auto h-10 w-10 text-gold-600" aria-hidden="true" />
          <p className="heading-display mt-4 text-3xl text-plum-900">{category || city ? "No vendors match yet" : "Vendors are joining"}</p>
          <p className="mx-auto mt-2 max-w-md text-ink/70">
            {category || city ? "Try another category or city." : "Be one of the first vendors hosts see on YIN."}
          </p>
          <Link href="/dashboard/vendor" prefetch={false} className="btn-plum mt-6">Register as a vendor</Link>
        </div>
      ) : (
        <ul className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {vendors.map((v) => (
            <li key={v.slug}><VendorCard v={v} /></li>
          ))}
        </ul>
      )}
    </section>
  );
}
