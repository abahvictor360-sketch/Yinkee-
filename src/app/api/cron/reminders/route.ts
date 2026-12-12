import { getAdminSupabase } from "@/lib/supabase/admin";
import { sendSms, smsConfigured } from "@/lib/sms";
import { productionOrigin } from "@/lib/site-origin";
import { fillReminder, lagosToday, reminderDay, toIntlPhone, type ReminderEvent } from "@/lib/reminders";

/**
 * Daily job (vercel.json): sends each event's automatic reminder by SMS on its reminder day.
 * Vercel sends "Authorization: Bearer $CRON_SECRET". If a day is missed, the next run catches up
 * before the event; each guest gets at most one automatic reminder (unique index in 0007).
 */
export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret || request.headers.get("authorization") !== `Bearer ${secret}`) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }
  const supabase = getAdminSupabase();
  if (!supabase || !smsConfigured) {
    return Response.json({ ok: true, skipped: "SMS service or database secret key not set" });
  }

  const today = lagosToday();
  const until = new Date(`${today}T12:00:00Z`);
  until.setUTCDate(until.getUTCDate() + 14);
  const { data: events, error } = await supabase
    .from("events")
    .select("id, title, event_date, start_time, venue, city, slug, reminder_days, reminder_message")
    .eq("reminder_auto", true)
    .gt("event_date", today)
    .lte("event_date", until.toISOString().slice(0, 10));
  if (error) return Response.json({ error: "Couldn’t load events" }, { status: 500 });

  const origin = productionOrigin();
  let sent = 0, failed = 0;
  for (const ev of events ?? []) {
    if (reminderDay(ev.event_date, ev.reminder_days) > today) continue;
    const [{ data: guests }, { data: done }] = await Promise.all([
      supabase.from("rsvps").select("id, full_name, phone, access_code").eq("event_id", ev.id).in("attending", ["Yes", "Maybe"]),
      supabase.from("reminder_sends").select("rsvp_id").eq("event_id", ev.id).eq("mode", "auto").eq("status", "sent"),
    ]);
    const already = new Set((done ?? []).map((d) => d.rsvp_id as string));
    for (const g of guests ?? []) {
      const phone = toIntlPhone(g.phone);
      if (!phone || already.has(g.id)) continue;
      const res = await sendSms(phone, fillReminder(ev.reminder_message ?? "", ev as ReminderEvent, g, origin));
      if (res.ok) sent++;
      else failed++;
      await supabase.from("reminder_sends").insert({
        event_id: ev.id,
        rsvp_id: g.id,
        channel: "sms",
        mode: "auto",
        status: res.ok ? "sent" : "failed",
        error: res.ok ? null : res.error,
      });
    }
  }
  return Response.json({ ok: true, today, sent, failed });
}
