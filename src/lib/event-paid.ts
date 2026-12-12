import "server-only";
import { redirect } from "next/navigation";
import { getAdminSupabase } from "./supabase/admin";
import { getServerSupabase } from "./supabase/server";
import { eventFee, getPricing } from "./settings";

/**
 * After a provider has verified a payment: publish the event, or, without the
 * database secret key, record it as pending for an admin to confirm. Always redirects.
 */
export async function finishVerifiedPayment(paid: { eventId: string; amountNaira: number } | null, ref: string): Promise<never> {
  if (!paid || !/^[0-9a-f-]{36}$/.test(paid.eventId)) redirect("/dashboard?payment=failed");

  const supabase = getAdminSupabase();
  if (!supabase) {
    const user = await getServerSupabase();
    await user?.rpc("report_event_payment", { eid: paid.eventId, ref: ref.slice(0, 120), amount: Math.round(paid.amountNaira) });
    redirect(`/dashboard/events/${paid.eventId}?paid=check`);
  }

  const { data: ev } = await supabase.from("events").select("id, type, payment_status").eq("id", paid.eventId).maybeSingle();
  if (!ev) redirect("/dashboard?payment=failed");
  const { planningFees } = await getPricing();
  if (paid.amountNaira + 0.5 < eventFee(ev.type as string, planningFees)) redirect(`/dashboard/events/${ev.id}/publish?error=amount`);

  if (!["paid", "waived"].includes(ev.payment_status as string)) {
    await supabase
      .from("events")
      .update({ payment_status: "paid", paid_at: new Date().toISOString(), payment_ref: ref.slice(0, 120), amount_due: Math.round(paid.amountNaira) })
      .eq("id", ev.id);
  }
  redirect(`/dashboard/events/${ev.id}?paid=1`);
}
