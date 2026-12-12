"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getServerSupabase } from "@/lib/supabase/server";
import { requireAdmin, requireProfile } from "@/lib/auth";
import { eventFee, getPricing } from "@/lib/settings";
import { paystackConfigured, startPayment } from "@/lib/paystack";
import { flutterwaveConfigured, flutterwaveRef, startFlutterwavePayment } from "@/lib/flutterwave";
import { siteOrigin } from "@/lib/site-origin";

const str = (v: FormDataEntryValue | null, max = 200) => (typeof v === "string" ? v.trim().slice(0, max) : "");
const isId = (s: string) => /^[0-9a-f-]{36}$/.test(s);

async function ownEvent(eventId: string) {
  const profile = await requireProfile(`/dashboard/events/${eventId}/publish`);
  const supabase = await getServerSupabase();
  if (!supabase || !isId(eventId)) return null;
  const { data } = await supabase.from("events").select("id, host_id, type, title, payment_status").eq("id", eventId).maybeSingle();
  if (!data || data.host_id !== profile.id) return null;
  const { planningFees } = await getPricing();
  return { supabase, profile, event: data, fee: eventFee(data.type as string, planningFees) };
}

export async function payWithPaystack(formData: FormData) {
  const eventId = str(formData.get("event_id"), 36);
  const own = await ownEvent(eventId);
  if (!own || !paystackConfigured || ["paid", "waived"].includes(own.event.payment_status as string)) redirect(`/dashboard/events/${eventId}/publish`);
  const url = await startPayment({
    email: own.profile.email,
    amountNaira: own.fee,
    reference: `yin-${eventId.slice(0, 8)}-${Date.now()}`,
    callbackUrl: `${await siteOrigin()}/api/paystack/callback`,
    metadata: { event_id: eventId },
  });
  redirect(url ?? `/dashboard/events/${eventId}/publish?error=paystack`);
}

export async function payWithFlutterwave(formData: FormData) {
  const eventId = str(formData.get("event_id"), 36);
  const own = await ownEvent(eventId);
  if (!own || !flutterwaveConfigured || ["paid", "waived"].includes(own.event.payment_status as string)) redirect(`/dashboard/events/${eventId}/publish`);
  const url = await startFlutterwavePayment({
    email: own.profile.email,
    name: own.profile.full_name ?? "",
    amountNaira: own.fee,
    txRef: flutterwaveRef(eventId),
    redirectUrl: `${await siteOrigin()}/api/flutterwave/callback`,
    title: `Publish ${own.event.title as string}`,
  });
  redirect(url ?? `/dashboard/events/${eventId}/publish?error=flutterwave`);
}

export type TransferState = { status: "idle" } | { status: "sent"; at: number } | { status: "error"; message: string; at: number };

export async function reportTransfer(_prev: TransferState, formData: FormData): Promise<TransferState> {
  const at = Date.now();
  const eventId = str(formData.get("event_id"), 36);
  const own = await ownEvent(eventId);
  if (!own) return { status: "error", message: "We couldn’t find this event.", at };
  const ref = str(formData.get("ref"), 120);
  if (ref.length < 3) return { status: "error", message: "Enter the name on the transfer or its reference, so we can match it.", at };
  const { error } = await own.supabase.rpc("report_event_payment", { eid: eventId, ref, amount: own.fee });
  if (error) return { status: "error", message: "We couldn’t send this. Please try again.", at };
  revalidatePath(`/dashboard/events/${eventId}`);
  revalidatePath(`/dashboard/events/${eventId}/publish`);
  revalidatePath("/admin");
  return { status: "sent", at };
}

export async function adminSetEventPayment(formData: FormData) {
  await requireAdmin();
  const supabase = await getServerSupabase();
  const id = str(formData.get("id"), 36);
  const status = str(formData.get("status"), 10);
  if (!supabase || !isId(id) || !["unpaid", "pending", "paid", "waived"].includes(status)) return;
  await supabase.rpc("set_event_payment", { eid: id, new_status: status, note: str(formData.get("note"), 500) });
  revalidatePath("/admin");
  revalidatePath(`/dashboard/events/${id}`);
}
