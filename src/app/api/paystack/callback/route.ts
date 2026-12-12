import { redirect } from "next/navigation";
import { getAdminSupabase } from "@/lib/supabase/admin";
import { getServerSupabase } from "@/lib/supabase/server";
import { paystackConfigured, verifyPayment } from "@/lib/paystack";
import { eventFee, getPricing } from "@/lib/settings";

/** Paystack sends the host back here; we verify the payment with Paystack before publishing. */
export async function GET(request: Request) {
  const reference = new URL(request.url).searchParams.get("reference") ?? "";
  if (!paystackConfigured || !/^[\w-]{6,100}$/.test(reference)) redirect("/dashboard");

  const paid = await verifyPayment(reference);
  if (!paid || !/^[0-9a-f-]{36}$/.test(paid.eventId)) redirect("/dashboard?payment=failed");

  const supabase = getAdminSupabase();
  if (!supabase) {
    // Without the secret key we cannot publish directly: record it as pending for an admin to confirm.
    const user = await getServerSupabase();
    await user?.rpc("report_event_payment", { eid: paid.eventId, ref: `Paystack ${reference}`.slice(0, 120), amount: Math.round(paid.amountNaira) });
    redirect(`/dashboard/events/${paid.eventId}?paid=check`);
  }

  const { data: ev } = await supabase.from("events").select("id, type, payment_status").eq("id", paid.eventId).maybeSingle();
  if (!ev) redirect("/dashboard?payment=failed");
  const { planningFees } = await getPricing();
  if (paid.amountNaira + 0.5 < eventFee(ev.type as string, planningFees)) redirect(`/dashboard/events/${ev.id}/publish?error=amount`);

  if (!["paid", "waived"].includes(ev.payment_status as string)) {
    await supabase
      .from("events")
      .update({ payment_status: "paid", paid_at: new Date().toISOString(), payment_ref: reference.slice(0, 120), amount_due: Math.round(paid.amountNaira) })
      .eq("id", ev.id);
  }
  redirect(`/dashboard/events/${ev.id}?paid=1`);
}
