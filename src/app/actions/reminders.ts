"use server";

import { revalidatePath } from "next/cache";
import { getServerSupabase } from "@/lib/supabase/server";
import { requireProfile } from "@/lib/auth";
import { sendSms, smsConfigured } from "@/lib/sms";
import { siteOrigin } from "@/lib/site-origin";
import { fillReminder, toIntlPhone, type ReminderEvent } from "@/lib/reminders";

const str = (v: FormDataEntryValue | null, max = 200) => (typeof v === "string" ? v.trim().slice(0, max) : "");
const isId = (s: string) => /^[0-9a-f-]{36}$/.test(s);

export type SettingsState = { status: "idle" } | { status: "saved"; at: number } | { status: "error"; message: string; at: number };

export async function saveReminderSettings(_prev: SettingsState, formData: FormData): Promise<SettingsState> {
  const at = Date.now();
  const eventId = str(formData.get("event_id"), 36);
  await requireProfile(`/dashboard/events/${eventId}/reminders`);
  const supabase = await getServerSupabase();
  if (!supabase || !isId(eventId)) return { status: "error", message: "Something went wrong.", at };

  const days = parseInt(str(formData.get("days"), 2), 10);
  if (!(days >= 1 && days <= 14)) return { status: "error", message: "Choose between 1 and 14 days before.", at };
  const message = str(formData.get("message"), 600);
  if (message && !message.includes("{event}") && message.length < 10) return { status: "error", message: "Write a longer message.", at };

  // RLS lets only the host (or an admin) update the event.
  const { data, error } = await supabase
    .from("events")
    .update({ reminder_auto: formData.get("auto") === "on", reminder_days: days, reminder_message: message || null })
    .eq("id", eventId)
    .select("id");
  if (error || !data?.length) return { status: "error", message: "We couldn’t save your reminder settings.", at };
  revalidatePath(`/dashboard/events/${eventId}/reminders`);
  return { status: "saved", at };
}

/** Records a reminder the host sent themselves on WhatsApp. */
export async function logWhatsAppReminder(eventId: string, rsvpId: string) {
  if (!isId(eventId) || !isId(rsvpId)) return;
  await requireProfile(`/dashboard/events/${eventId}/reminders`);
  const supabase = await getServerSupabase();
  if (!supabase) return;
  await supabase.from("reminder_sends").insert({ event_id: eventId, rsvp_id: rsvpId, channel: "whatsapp", mode: "manual" });
  revalidatePath(`/dashboard/events/${eventId}/reminders`);
}

export type SmsState = { status: "idle" } | { status: "done"; sent: number; failed: number; skipped: number; at: number } | { status: "error"; message: string; at: number };

/** Sends the reminder by SMS now, to every guest who said Yes or Maybe and left a phone number. */
export async function sendSmsRemindersNow(_prev: SmsState, formData: FormData): Promise<SmsState> {
  const at = Date.now();
  const eventId = str(formData.get("event_id"), 36);
  const onlyNew = formData.get("scope") === "new";
  await requireProfile(`/dashboard/events/${eventId}/reminders`);
  const supabase = await getServerSupabase();
  if (!supabase || !isId(eventId)) return { status: "error", message: "Something went wrong.", at };
  if (!smsConfigured) return { status: "error", message: "No SMS service is connected yet. Send on WhatsApp for now.", at };

  const { data: ev } = await supabase
    .from("events")
    .select("id, title, event_date, start_time, venue, city, slug, reminder_message")
    .eq("id", eventId)
    .maybeSingle();
  // rsvps are only readable by the host or an admin, so an empty list also covers "not yours".
  const [{ data: guests }, { data: sent }] = await Promise.all([
    supabase.from("rsvps").select("id, full_name, phone, access_code").eq("event_id", eventId).in("attending", ["Yes", "Maybe"]),
    supabase.from("reminder_sends").select("rsvp_id").eq("event_id", eventId).eq("status", "sent"),
  ]);
  if (!ev || !guests) return { status: "error", message: "We couldn’t load your guest list.", at };

  const already = new Set((sent ?? []).map((s) => s.rsvp_id as string));
  const origin = await siteOrigin();
  let ok = 0, failed = 0, skipped = 0;
  for (const g of guests) {
    const phone = toIntlPhone(g.phone);
    if (!phone || (onlyNew && already.has(g.id))) {
      skipped++;
      continue;
    }
    const res = await sendSms(phone, fillReminder(ev.reminder_message ?? "", ev as ReminderEvent, g, origin));
    if (res.ok) ok++;
    else failed++;
    await supabase.from("reminder_sends").insert({
      event_id: eventId,
      rsvp_id: g.id,
      channel: "sms",
      mode: "manual",
      status: res.ok ? "sent" : "failed",
      error: res.ok ? null : res.error,
    });
  }
  revalidatePath(`/dashboard/events/${eventId}/reminders`);
  return { status: "done", sent: ok, failed, skipped, at };
}
