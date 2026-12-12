import Image from "next/image";
import Link from "next/link";
import { Crown, MapPin, Sparkles, Store } from "lucide-react";
import { formatNaira } from "@/lib/format";
import type { Vendor } from "@/lib/vendors";

export type VendorCardData = Pick<Vendor, "slug" | "business_name" | "category" | "city" | "cover_url" | "starting_price" | "plan">;

export function PlanBadge({ plan }: { plan: Vendor["plan"] }) {
  if (plan === "premium")
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-gold-300 px-2.5 py-0.5 text-xs font-semibold text-plum-950">
        <Crown className="h-3.5 w-3.5" aria-hidden="true" /> Premium
      </span>
    );
  if (plan === "featured")
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-plum-900 px-2.5 py-0.5 text-xs font-semibold text-cream-50">
        <Sparkles className="h-3.5 w-3.5 text-gold-300" aria-hidden="true" /> Featured
      </span>
    );
  return null;
}

export function VendorCard({ v, compact }: { v: VendorCardData; compact?: boolean }) {
  return (
    <Link
      href={`/vendors/${v.slug}`}
      className={`group block overflow-hidden rounded-3xl bg-white shadow-sm ring-1 transition hover:-translate-y-0.5 hover:shadow-lg ${v.plan === "premium" ? "ring-gold-500/60" : "ring-plum-900/5"}`}
    >
      <div className={`relative ${compact ? "aspect-[16/10]" : "aspect-[4/3]"} bg-cream-200`}>
        {v.cover_url ? (
          <Image src={v.cover_url} alt="" fill sizes="(min-width: 1024px) 30vw, (min-width: 640px) 45vw, 90vw" className="object-cover transition duration-500 group-hover:scale-[1.03]" />
        ) : (
          <div className="grid h-full place-items-center text-plum-900/30">
            <Store className="h-12 w-12" aria-hidden="true" />
          </div>
        )}
        <div className="absolute top-3 left-3">
          <PlanBadge plan={v.plan} />
        </div>
      </div>
      <div className="p-5">
        <p className="text-xs font-medium tracking-[0.18em] text-gold-700 uppercase">{v.category}</p>
        <h3 className="mt-1.5 font-display text-2xl font-semibold text-plum-900">{v.business_name}</h3>
        <p className="mt-2 flex flex-wrap items-center justify-between gap-2 text-sm text-ink/70">
          <span className="inline-flex items-center gap-1.5"><MapPin className="h-4 w-4 text-gold-600" aria-hidden="true" />{v.city}</span>
          {v.starting_price != null && <span>From <span className="font-semibold text-plum-900">{formatNaira(v.starting_price)}</span></span>}
        </p>
      </div>
    </Link>
  );
}
