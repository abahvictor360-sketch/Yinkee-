import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ArrowLeft, AtSign, MapPin, Phone, Store } from "lucide-react";
import { WhatsAppIcon } from "@/components/icons";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { EventGallery } from "@/components/event/gallery";
import { EnquiryForm } from "@/components/vendors/enquiry-form";
import { PlanBadge } from "@/components/vendors/vendor-card";
import { getSupabase } from "@/lib/supabase/server";
import { formatNaira } from "@/lib/format";
import { vendorColumns, visiblePhotos, waLink, type Vendor } from "@/lib/vendors";

async function loadVendor(slug: string) {
  if (!/^[a-z0-9-]{3,60}$/.test(slug)) return null;
  const supabase = getSupabase();
  if (!supabase) return null;
  const { data } = await supabase.from("vendors").select(vendorColumns).eq("slug", slug).eq("status", "approved").maybeSingle();
  return data as Vendor | null;
}

export async function generateMetadata({ params }: PageProps<"/vendors/[slug]">): Promise<Metadata> {
  const v = await loadVendor((await params).slug);
  if (!v) return { title: "Vendor not found" };
  return { title: `${v.business_name} · ${v.category} in ${v.city}`, description: v.about?.slice(0, 160) ?? `${v.category} in ${v.city}` };
}

export default function VendorPage({ params }: PageProps<"/vendors/[slug]">) {
  return (
    <>
      <SiteHeader />
      <main className="min-h-dvh bg-cream-100">
        <Suspense fallback={<div className="h-96 bg-gradient-to-b from-plum-950 to-plum-900" />}>
          <VendorBody params={params} />
        </Suspense>
      </main>
      <SiteFooter />
    </>
  );
}

async function VendorBody({ params }: Pick<PageProps<"/vendors/[slug]">, "params">) {
  const v = await loadVendor((await params).slug);
  if (!v) notFound();
  const wa = waLink(v.whatsapp || v.phone);
  const photos = visiblePhotos(v);
  const waText = `Hello ${v.business_name}, I found you on YIN.`;

  return (
    <>
      <section className="bg-gradient-to-b from-plum-950 to-plum-900 px-5 pt-28 pb-14 sm:pt-32">
        <div className="mx-auto grid max-w-6xl items-center gap-10 lg:grid-cols-[1.1fr_1fr]">
          <div className="relative aspect-[4/3] overflow-hidden rounded-[2rem] bg-plum-800 ring-1 ring-gold-400/30">
            {v.cover_url ? (
              <Image src={v.cover_url} alt={v.business_name} fill preload sizes="(min-width: 1024px) 55vw, 95vw" className="object-cover" />
            ) : (
              <div className="grid h-full place-items-center text-gold-300/40"><Store className="h-16 w-16" aria-hidden="true" /></div>
            )}
          </div>
          <div className="text-cream-50">
            <Link href="/vendors" className="inline-flex min-h-11 items-center gap-2 text-sm text-cream-50/75 hover:text-gold-300">
              <ArrowLeft className="h-4 w-4" /> All vendors
            </Link>
            <div className="mt-3 flex flex-wrap items-center gap-3">
              <p className="text-xs font-medium tracking-[0.22em] text-gold-300 uppercase">{v.category}</p>
              <PlanBadge plan={v.plan} />
            </div>
            <h1 className="heading-display mt-3 text-5xl text-gold-300 italic sm:text-6xl">{v.business_name}</h1>
            <p className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-cream-50/85">
              <span className="inline-flex items-center gap-1.5"><MapPin className="h-4 w-4 text-gold-400" aria-hidden="true" />{v.city}</span>
              {v.starting_price != null && <span>From <span className="font-semibold text-cream-50">{formatNaira(v.starting_price)}</span></span>}
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              {wa && (
                <a href={`${wa}?text=${encodeURIComponent(waText)}`} target="_blank" rel="noopener noreferrer" className="btn-gold">
                  <WhatsAppIcon className="h-4 w-4" /> WhatsApp
                </a>
              )}
              <a href={`tel:${v.phone.replace(/\s/g, "")}`} className="btn-outline-light">
                <Phone className="h-4 w-4" /> Call
              </a>
              {v.instagram && (
                <a href={`https://instagram.com/${v.instagram}`} target="_blank" rel="noopener noreferrer" className="btn-outline-light">
                  <AtSign className="h-4 w-4" /> {v.instagram} on Instagram
                </a>
              )}
            </div>
          </div>
        </div>
      </section>

      <div className="mx-auto grid max-w-6xl gap-10 px-5 py-14 sm:px-8 lg:grid-cols-[1.2fr_1fr]">
        <div className="space-y-10">
          {v.about && (
            <section>
              <h2 className="heading-display text-3xl text-plum-900">About</h2>
              <p className="mt-4 text-lg leading-relaxed whitespace-pre-line text-ink/80">{v.about}</p>
            </section>
          )}
          {v.services.length > 0 && (
            <section>
              <h2 className="heading-display text-3xl text-plum-900">Services and prices</h2>
              <ul className="mt-4 divide-y divide-plum-900/10 rounded-2xl bg-white shadow-sm ring-1 ring-plum-900/5">
                {v.services.map((s, i) => (
                  <li key={i} className="flex flex-wrap items-baseline justify-between gap-3 px-5 py-4">
                    <span className="font-display text-xl text-ink">{s.name}</span>
                    {s.price && <span className="font-semibold text-plum-900">{s.price}</span>}
                  </li>
                ))}
              </ul>
            </section>
          )}
          {photos.length > 0 && (
            <section>
              <h2 className="heading-display mb-4 text-3xl text-plum-900">Photos</h2>
              <EventGallery photos={photos} title={v.business_name} />
            </section>
          )}
        </div>

        <aside className="lg:sticky lg:top-28 lg:self-start">
          <div className="rounded-[2rem] bg-white p-6 shadow-sm ring-1 ring-plum-900/5 sm:p-8">
            <h2 className="heading-display text-3xl text-plum-900">Send an enquiry</h2>
            <p className="mt-1 mb-5 text-sm text-ink/70">{v.business_name} gets your message and replies on your phone.</p>
            <EnquiryForm slug={v.slug} vendorName={v.business_name} />
          </div>
        </aside>
      </div>
    </>
  );
}
