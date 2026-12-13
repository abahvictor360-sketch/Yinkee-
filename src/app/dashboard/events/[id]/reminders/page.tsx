import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ArrowLeft, BellRing, Info } from "lucide-react";
import { Loading, PageTitle, Panel, Table, Tag } from "@/components/dashboard/ui";
import { requireProfile } from "@/lib/auth";
import { getServerSupabase } from "@/lib/supabase/server";
import { eventAccess } from "@/lib/event-access";
import { smsConfigured } from "@/lib/sms";
import { adminConfigured } from "@/lib/supabase/admin";
import { siteOrigin } from "@/lib/site-origin";
import { formatDateShort, formatDateTime } from "@/lib/format";
import { defaultReminder, fillReminder, lagosToday, reminderDay, toIntlPhone, type ReminderEvent } from "@/lib/reminders";
import { SettingsForm } from "./settings-form";
import { SendSmsNow, WhatsAppReminder } from "./send-buttons";

export default function RemindersPage({ params }: PageProps<"/dashboard/events/[id]/reminders">) {
  return (
    <Suspense fallback={<Loading />}>
      <Reminders params={params} />
    </Suspense>
  );
}

type Guest = { id: string; full_name: string; phone: string | null; attending: string; access_code: string | null };
type Send = { rsvp_id: string; channel: string; mode: string; status: string; created_at: string };

async function Reminders({ params }: Pick<PageProps<"/dashboard/events/[id]/reminders">, "params">) {
  const { id } = await params;
  await requireProfile(`/dashboard/events/${id}/reminders`);
  const supabase = await getServerSupabase();
  if (!supabase || !/^[0-9a-f-]{36}$/.test(id)) notFound();

  const { data: ev } = await supabase
    .from("events")
    .select("id, host_id, slug, title, event_date, start_time, venue, city, reminder_auto, reminder_days, reminder_message")
    .eq("id", id)
    .maybeSingle();
  if (!ev || !(await eventAccess(supabase, ev.id)).canManage) notFound();

  const [{ data: g }, { data: s }, origin] = await Promise.all([
    supabase.from("rsvps").select("id, full_name, phone, attending, access_code").eq("event_id", id).in("attending", ["Yes", "Maybe"]).order("created_at"),
    supabase.from("reminder_sends").select("rsvp_id, channel, mode, status, created_at").eq("event_id", id).order("created_at", { ascending: false }),
    siteOrigin(),
  ]);
  const guests = (g ?? []) as Guest[];
  const sends = (s ?? []) as Send[];
  const last = new Map<string, Send>();
  for (const x of sends) if (x.status === "sent" && !last.has(x.rsvp_id)) last.set(x.rsvp_id, x);

  const event = ev as ReminderEvent & { reminder_auto: boolean; reminder_days: number; reminder_message: string | null };
  const template = event.reminder_message ?? defaultReminder;
  const sendDay = reminderDay(event.event_date, event.reminder_days);
  const today = lagosToday();
  const autoReady = smsConfigured && adminConfigured;
  const withPhone = guests.filter((x) => toIntlPhone(x.phone)).length;
  const blank = { full_name: "", access_code: null };
  const venueText = fillReminder("{venue}", event, blank, origin);
  const sample = {
    "{name}": guests[0]?.full_name.split(" ")[0] ?? "Ada",
    "{event}": event.title,
    "{date}": fillReminder("{date}", event, blank, origin),
    "{venue}": venueText ? ` ${venueText}` : "",
    "{code}": "Your access code is YIN-1234. ",
    "{link}": `${origin}/e/${event.slug}`,
  };

  let autoLine: string;
  if (!event.reminder_auto) autoLine = "Automatic reminders are off. You can send them yourself below.";
  else if (sendDay < today) autoLine = `The reminder day (${formatDateShort(sendDay)}) has passed. You can still send them yourself below.`;
  else autoLine = `Automatic reminders go out on ${formatDateShort(sendDay)}, ${event.reminder_days} ${event.reminder_days === 1 ? "day" : "days"} before the event.`;

  return (
    <div className="max-w-5xl">
      <Link href={`/dashboard/events/${id}`} className="mb-6 inline-flex min-h-11 items-center gap-2 text-sm text-ink/70 hover:text-plum-900">
        <ArrowLeft className="h-4 w-4" /> {event.title}
      </Link>
      <PageTitle kicker="Guest reminders" title="Reminders" />

      <div className="mt-6 flex items-start gap-3 rounded-2xl bg-plum-900 px-5 py-4 text-cream-50" role="status">
        <BellRing className="mt-0.5 h-5 w-5 shrink-0 text-gold-300" aria-hidden="true" />
        <div>
          <p className="font-medium">{autoLine}</p>
          <p className="mt-1 text-sm text-cream-50/80">
            {guests.length} {guests.length === 1 ? "guest" : "guests"} said Yes or Maybe · {withPhone} left a phone number · {last.size} reminded so far
          </p>
        </div>
      </div>

      {!autoReady && (
        <p className="mt-4 flex items-start gap-3 rounded-2xl bg-gold-100 px-5 py-4 text-sm text-plum-900">
          <Info className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          Automatic and SMS sending switch on once YIN connects an SMS service. Until then, your settings are saved and you can remind guests on WhatsApp below.
        </p>
      )}

      <section className="mt-8 rounded-3xl bg-white p-6 shadow-sm ring-1 ring-plum-900/5 sm:p-8">
        <h2 className="heading-display text-3xl text-plum-900">Settings</h2>
        <div className="mt-5">
          <SettingsForm eventId={id} auto={event.reminder_auto} days={event.reminder_days} message={event.reminder_message} sample={sample} />
        </div>
      </section>

      <Panel
        title="Send now"
        action={<SendSmsNow eventId={id} enabled={smsConfigured && withPhone > 0} />}
      >
        <Table head={["Guest", "Reply", "Phone", "Last reminded", ""]} empty="No guests have said Yes or Maybe yet.">
          {guests.map((x) => {
            const phone = toIntlPhone(x.phone);
            const prev = last.get(x.id);
            const text = fillReminder(template, event, x, origin);
            return (
              <tr key={x.id}>
                <td className="px-5 py-3.5 font-medium whitespace-nowrap">{x.full_name}</td>
                <td className="px-5 py-3.5"><Tag tone={x.attending === "Yes" ? "accent" : "neutral"}>{x.attending}</Tag></td>
                <td className="px-5 py-3.5 whitespace-nowrap text-ink/75">{x.phone ?? "—"}</td>
                <td className="px-5 py-3.5 whitespace-nowrap text-ink/75">
                  {prev ? `${formatDateTime(prev.created_at)} · ${prev.channel === "sms" ? "SMS" : "WhatsApp"}${prev.mode === "auto" ? " (auto)" : ""}` : "Not yet"}
                </td>
                <td className="px-5 py-3.5 text-right">
                  {phone ? (
                    <WhatsAppReminder eventId={id} rsvpId={x.id} name={x.full_name} sentBefore={Boolean(prev)} href={`https://wa.me/${phone}?text=${encodeURIComponent(text)}`} />
                  ) : (
                    <span className="text-sm text-ink/60">No phone number</span>
                  )}
                </td>
              </tr>
            );
          })}
        </Table>
      </Panel>
    </div>
  );
}
