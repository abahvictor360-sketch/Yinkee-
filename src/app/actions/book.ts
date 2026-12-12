"use server";

import { getSupabase } from "@/lib/supabase/server";
import { bookingEventTypes, bookingServices, site } from "@/lib/site";

export type BookState =
  | { status: "idle" }
  | { status: "ok"; name: string; phone: string; eventType: string }
  | { status: "error"; message: string; fields?: Record<string, string>; values: BookValues; attempt: number };

export type BookValues = {
  name: string;
  phone: string;
  event_type: string;
  event_date: string;
  guests: string;
  city: string;
  message: string;
  services: string[];
};

const str = (v: FormDataEntryValue | null, max = 200) => (typeof v === "string" ? v.trim().slice(0, max) : "");

export async function requestQuote(prev: BookState, formData: FormData): Promise<BookState> {
  const attempt = (prev.status === "error" ? prev.attempt : 0) + 1;
  // Honeypot: real people never fill this hidden field.
  if (str(formData.get("company"))) return { status: "ok", name: "", phone: "", eventType: "" };

  const name = str(formData.get("name"), 120);
  const phone = str(formData.get("phone"), 30);
  const eventType = str(formData.get("event_type"), 40);
  const eventDate = str(formData.get("event_date"), 10);
  const guestsRaw = str(formData.get("guests"), 6);
  const city = str(formData.get("city"), 80);
  const message = str(formData.get("message"), 1000);
  const services = formData
    .getAll("services")
    .map((s) => String(s))
    .filter((s): s is (typeof bookingServices)[number] => (bookingServices as readonly string[]).includes(s));

  // Echoed back on errors so the form can be refilled (React resets forms after an action).
  const values: BookValues = { name, phone, event_type: eventType, event_date: eventDate, guests: guestsRaw, city, message, services };

  const fields: Record<string, string> = {};
  if (name.length < 2) fields.name = "Please enter your name.";
  if (!/^\+?[0-9 ()-]{7,20}$/.test(phone)) fields.phone = "Please enter a phone number we can call.";
  if (!(bookingEventTypes as readonly string[]).includes(eventType)) fields.event_type = "Choose an event type.";
  if (eventDate && !/^\d{4}-\d{2}-\d{2}$/.test(eventDate)) fields.event_date = "Choose a valid date.";
  const guests = guestsRaw ? Number(guestsRaw) : null;
  if (guests !== null && (!Number.isInteger(guests) || guests < 1 || guests > 100000)) fields.guests = "Enter a number of guests.";
  if (Object.keys(fields).length) return { status: "error", message: "Please check the highlighted fields.", fields, values, attempt };

  const supabase = getSupabase();
  if (!supabase) {
    return {
      status: "error",
      message: `Online requests are not switched on yet. Please call or WhatsApp us on ${site.phone}.`,
      values,
      attempt,
    };
  }

  const { error } = await supabase.from("quote_requests").insert({
    name,
    phone,
    event_type: eventType,
    event_date: eventDate || null,
    guests,
    city: city || null,
    services,
    message: message || null,
  });

  if (error) {
    console.error("quote_requests insert failed", error);
    return {
      status: "error",
      message: `We couldn't send your request just now. Please try again, or call ${site.phone}.`,
      values,
      attempt,
    };
  }

  return { status: "ok", name, phone, eventType };
}
