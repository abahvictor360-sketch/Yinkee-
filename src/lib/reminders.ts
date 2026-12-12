export const defaultReminder =
  "Hi {name}, a reminder that {event} is on {date}{venue}. {code}See the details: {link}";

export const reminderTags = [
  { tag: "{name}", l: "Guest’s first name" },
  { tag: "{event}", l: "Event name" },
  { tag: "{date}", l: "Date and time" },
  { tag: "{venue}", l: "“at” the venue" },
  { tag: "{code}", l: "Access code" },
  { tag: "{link}", l: "Event page link" },
];

export type ReminderEvent = { title: string; event_date: string; start_time: string | null; venue: string | null; city: string | null; slug: string };
export type ReminderGuest = { full_name: string; access_code: string | null };

const longDate = new Intl.DateTimeFormat("en-GB", { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" });
const time12 = (t: string) => {
  const [h, m] = t.split(":").map(Number);
  return `${h % 12 || 12}${m ? `:${String(m).padStart(2, "0")}` : ""}${h < 12 ? "am" : "pm"}`;
};

/** Fill a reminder template for one guest. */
export function fillReminder(template: string, ev: ReminderEvent, guest: ReminderGuest, origin: string) {
  const date = longDate.format(new Date(`${ev.event_date}T12:00:00Z`)) + (ev.start_time ? `, ${time12(ev.start_time)}` : "");
  const place = [ev.venue, ev.city].filter(Boolean).join(", ");
  const values: Record<string, string> = {
    "{name}": guest.full_name.split(" ")[0],
    "{event}": ev.title,
    "{date}": date,
    "{venue}": place ? ` at ${place}` : "",
    "{code}": guest.access_code ? `Your access code is ${guest.access_code}. ` : "",
    "{link}": `${origin}/e/${ev.slug}`,
  };
  return (template || defaultReminder).replace(/\{(name|event|date|venue|code|link)\}/g, (t) => values[t] ?? t).trim();
}

/** Nigerian numbers to international digits (0813… → 234813…). Null when it can't be a phone number. */
export function toIntlPhone(raw: string | null) {
  if (!raw) return null;
  const d = raw.replace(/\D/g, "");
  if (d.length === 11 && d.startsWith("0")) return `234${d.slice(1)}`;
  if (d.length === 10 && /^[789]/.test(d)) return `234${d}`;
  if (d.length >= 11 && d.length <= 15 && !d.startsWith("0")) return d;
  return null;
}

/** Today's date in Lagos as YYYY-MM-DD. */
export const lagosToday = (now = new Date()) => new Intl.DateTimeFormat("en-CA", { timeZone: "Africa/Lagos" }).format(now);

/** The day reminders go out: the event date minus the chosen number of days. */
export function reminderDay(eventDate: string, days: number) {
  const d = new Date(`${eventDate}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() - days);
  return d.toISOString().slice(0, 10);
}
