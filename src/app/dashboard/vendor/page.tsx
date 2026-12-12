import Link from "next/link";
import { Suspense } from "react";
import { CheckCircle2, Clock, ExternalLink, PauseCircle, XCircle } from "lucide-react";
import { WhatsAppIcon } from "@/components/icons";
import { Loading, PageTitle, Panel, Table } from "@/components/dashboard/ui";
import { requireProfile } from "@/lib/auth";
import { getServerSupabase } from "@/lib/supabase/server";
import { formatDateShort, formatDateTime, formatNaira } from "@/lib/format";
import { site } from "@/lib/site";
import { isPlan, vendorColumns, vendorPlans, type Vendor } from "@/lib/vendors";
import { VendorForm } from "./vendor-form";
import { getPricing } from "@/lib/settings";

export default function VendorDashboardPage({ searchParams }: PageProps<"/dashboard/vendor">) {
  return (
    <Suspense fallback={<Loading />}>
      <VendorDashboard searchParams={searchParams} />
    </Suspense>
  );
}

type Enquiry = { id: string; from_name: string; phone: string; event_type: string | null; event_date: string | null; message: string; created_at: string };

async function VendorDashboard({ searchParams }: Pick<PageProps<"/dashboard/vendor">, "searchParams">) {
  const profile = await requireProfile("/dashboard/vendor");
  const sp = await searchParams;
  const supabase = await getServerSupabase();
  const { data } = supabase ? await supabase.from("vendors").select(vendorColumns).eq("owner_id", profile.id).maybeSingle() : { data: null };
  const vendor = data as Vendor | null;
  const { data: enq } = vendor && supabase
    ? await supabase.from("vendor_enquiries").select("id, from_name, phone, event_type, event_date, message, created_at").eq("vendor_id", vendor.id).order("created_at", { ascending: false }).limit(100)
    : { data: [] };
  const enquiries = (enq ?? []) as Enquiry[];
  const wanted = isPlan(sp.plan) ? sp.plan : "starter";
  const { vendorPlanPrices } = await getPricing();

  const planId = vendor?.requested_plan ?? wanted;
  const plan = vendorPlans[planId];
  const price = vendorPlanPrices[planId];
  const payText = vendor
    ? `Hello YIN, I registered ${vendor.business_name} as a vendor and chose the ${plan.name} plan (${formatNaira(price)}). How do I pay?`
    : "";

  return (
    <div className="max-w-4xl">
      <PageTitle kicker="For vendors" title={vendor ? vendor.business_name : "Register your business"}>
        {vendor?.status === "approved" && (
          <Link href={`/vendors/${vendor.slug}`} target="_blank" className="btn-plum">
            View my page <ExternalLink className="h-4 w-4" />
          </Link>
        )}
      </PageTitle>
      {!vendor && (
        <p className="mt-3 max-w-2xl text-ink/70">
          Bakers, planners, MCs, DJs, surprise planners and more: list your services where hosts plan their events.{" "}
          <Link href="/vendors/pricing" className="font-medium text-gold-700 underline">See vendor plans</Link>
        </p>
      )}

      {vendor && (
        <div className="mt-6 rounded-2xl bg-plum-900 px-5 py-4 text-cream-50" role="status">
          {vendor.status === "pending" && (
            <>
              <p className="flex items-center gap-2 font-medium"><Clock className="h-5 w-5 text-gold-300" /> Waiting for payment confirmation</p>
              <p className="mt-1 text-sm text-cream-50/80">
                You chose {plan.name} ({formatNaira(price)}). Message us on WhatsApp for payment details. Your page goes live once we confirm payment.
              </p>
              <a href={`${site.whatsapp}?text=${encodeURIComponent(payText)}`} target="_blank" rel="noopener noreferrer" className="btn-gold mt-4">
                <WhatsAppIcon className="h-4 w-4" /> Message YIN to pay
              </a>
            </>
          )}
          {vendor.status === "approved" && (
            <p className="flex items-center gap-2 font-medium">
              <CheckCircle2 className="h-5 w-5 text-gold-300" /> Your page is live on the {vendorPlans[vendor.plan ?? "starter"].name} plan
            </p>
          )}
          {vendor.status === "paused" && (
            <p className="flex items-center gap-2 font-medium"><PauseCircle className="h-5 w-5 text-gold-300" /> Your listing is paused. Message YIN to renew.</p>
          )}
          {vendor.status === "rejected" && (
            <p className="flex items-center gap-2 font-medium"><XCircle className="h-5 w-5 text-gold-300" /> We couldn’t approve your listing.</p>
          )}
          {vendor.admin_note && <p className="mt-2 text-sm text-cream-50/85">Note from YIN: {vendor.admin_note}</p>}
        </div>
      )}

      {vendor && (
        <Panel title="Enquiries">
          <Table head={["Received", "From", "Phone", "Event", "Message"]} empty="No enquiries yet. They’ll show here when hosts contact you.">
            {enquiries.map((e) => (
              <tr key={e.id} className="align-top">
                <td className="px-5 py-3.5 whitespace-nowrap text-ink/70">{formatDateTime(e.created_at)}</td>
                <td className="px-5 py-3.5 font-medium whitespace-nowrap">{e.from_name}</td>
                <td className="px-5 py-3.5 whitespace-nowrap">
                  <a href={`tel:${e.phone.replace(/\s/g, "")}`} className="text-gold-700 underline-offset-4 hover:underline">{e.phone}</a>
                </td>
                <td className="px-5 py-3.5 whitespace-nowrap text-ink/75">
                  {[e.event_type, e.event_date ? formatDateShort(e.event_date) : null].filter(Boolean).join(" · ") || "—"}
                </td>
                <td className="px-5 py-3.5 text-ink/80">{e.message}</td>
              </tr>
            ))}
          </Table>
        </Panel>
      )}

      <VendorForm
        userId={profile.id}
        isNew={!vendor}
        prices={vendorPlanPrices}
        approvedPlan={vendor?.status === "approved" ? vendor.plan : null}
        initial={{
          business_name: vendor?.business_name ?? "",
          slug: vendor?.slug ?? "",
          category: vendor?.category ?? "",
          city: vendor?.city ?? "",
          about: vendor?.about ?? "",
          services: vendor?.services ?? [],
          starting_price: vendor?.starting_price != null ? String(vendor.starting_price) : "",
          phone: vendor?.phone ?? profile.phone ?? "",
          whatsapp: vendor?.whatsapp ?? "",
          instagram: vendor?.instagram ?? "",
          cover_url: vendor?.cover_url ?? "",
          photos: vendor?.photos ?? [],
          requested_plan: vendor?.requested_plan ?? wanted,
        }}
      />
    </div>
  );
}
