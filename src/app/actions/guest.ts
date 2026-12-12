"use server";

import { revalidatePath } from "next/cache";
import { getSupabase } from "@/lib/supabase/server";
import { samplePages } from "@/lib/event-page";

const str = (v: FormDataEntryValue | null, max = 200) => (typeof v === "string" ? v.trim().slice(0, max) : "");
const isSample = (slug: string) => samplePages.some((p) => p.slug === slug);

export type RsvpValues = { name: string; phone: string; attend: string; count: string; side: string; note: string };
export type RsvpState =
  | { status: "idle" }
  | { status: "error"; message: string; field?: "name" | "phone"; values: RsvpValues; attempt: number }
  | { status: "done"; name: string; reply: "Yes" | "No" | "Maybe"; count: number; code: string | null; sample: boolean };

export async function submitRsvp(prev: RsvpState, formData: FormData): Promise<RsvpState> {
  const attempt = (prev.status === "error" ? prev.attempt : 0) + 1;
  const slug = str(formData.get("slug"), 80);
  const values: RsvpValues = {
    name: str(formData.get("name"), 120),
    phone: str(formData.get("phone"), 30),
    attend: str(formData.get("attend"), 10),
    count: str(formData.get("count"), 2),
    side: str(formData.get("side"), 10),
    note: str(formData.get("note"), 500),
  };
  const fail = (message: string, field?: "name" | "phone"): RsvpState => ({ status: "error", message, field, values, attempt });

  if (str(formData.get("website"), 100)) return fail("Something went wrong. Please try again.");
  if (values.name.length < 2) return fail("Enter your full name.", "name");
  if (values.phone && !/^[+\d][\d\s-]{6,}$/.test(values.phone)) return fail("Enter a valid phone number.", "phone");
  const reply = (["Yes", "No", "Maybe"] as const).find((r) => r === values.attend) ?? "Yes";
  const count = Math.min(4, Math.max(1, parseInt(values.count, 10) || 1));
  const side = { Bride: "The bride", Groom: "The groom", Both: "Both" }[values.side as "Bride" | "Groom" | "Both"] ?? "";

  // Sample pages show the flow without saving anything.
  if (isSample(slug)) {
    const code = reply === "Yes" ? `YIN-${String(Math.floor(Math.random() * 10000)).padStart(4, "0")}` : null;
    return { status: "done", name: values.name, reply, count, code, sample: true };
  }

  const supabase = getSupabase();
  if (!supabase) return fail("RSVPs are not switched on yet. Please contact the host directly.");
  const { data, error } = await supabase.rpc("submit_rsvp", {
    p_slug: slug,
    p_full_name: values.name,
    p_phone: values.phone || null,
    p_attending: reply,
    p_party_size: count,
    p_guest_of: side || null,
    p_note: values.note || null,
  });
  if (error) {
    console.error("rsvp failed", error);
    return fail("We couldn’t save your RSVP. Please try again.");
  }
  return { status: "done", name: values.name, reply, count, code: (data as string | null) ?? null, sample: false };
}

export type GiveValues = { amount: string; show: string; name: string; msg: string };
export type GiveState =
  | { status: "idle" }
  | { status: "error"; message: string; field?: "amount" | "name"; values: GiveValues; attempt: number }
  | { status: "done"; amount: number; sample: boolean };

export async function recordGift(prev: GiveState, formData: FormData): Promise<GiveState> {
  const attempt = (prev.status === "error" ? prev.attempt : 0) + 1;
  const slug = str(formData.get("slug"), 80);
  const values: GiveValues = {
    amount: str(formData.get("amount"), 20),
    show: str(formData.get("show"), 20),
    name: str(formData.get("name"), 120),
    msg: str(formData.get("msg"), 500),
  };
  const fail = (message: string, field?: "amount" | "name"): GiveState => ({ status: "error", message, field, values, attempt });

  if (str(formData.get("website"), 100)) return fail("Something went wrong. Please try again.");
  const amount = parseInt(values.amount.replace(/\D/g, ""), 10) || 0;
  if (amount < 100 || amount > 100_000_000) return fail("Enter the amount you sent.", "amount");
  const anonymous = values.show === "Anonymous";
  if (!anonymous && values.name.length < 2) return fail("Enter your name, or choose Anonymous.", "name");

  if (isSample(slug)) return { status: "done", amount, sample: true };

  const supabase = getSupabase();
  if (!supabase) return fail("Contributions are not switched on yet. Please contact the host directly.");
  const { error } = await supabase.rpc("record_contribution", {
    p_slug: slug,
    p_amount: amount,
    p_anonymous: anonymous,
    p_display_name: anonymous ? null : values.name,
    p_message: values.msg || null,
  });
  if (error) {
    console.error("contribution failed", error);
    return fail(error.code === "22023" ? "This host has turned off anonymous contributions." : "We couldn’t record that. Please try again.");
  }
  revalidatePath(`/e/${slug}`);
  return { status: "done", amount, sample: false };
}
