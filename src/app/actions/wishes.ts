"use server";

import { revalidatePath } from "next/cache";
import { getServerSupabase, getSupabase } from "@/lib/supabase/server";
import { requireProfile } from "@/lib/auth";
import { samplePages } from "@/lib/event-page";

const str = (v: FormDataEntryValue | null, max = 200) => (typeof v === "string" ? v.trim().slice(0, max) : "");
const isId = (s: string) => /^[0-9a-f-]{36}$/.test(s);

export type WishState =
  | { status: "idle" }
  | { status: "error"; message: string; name: string; message_: string; anonymous: boolean; at: number }
  | { status: "done"; who: string | null; anonymous: boolean; message: string; at: number };

export async function submitWish(_prev: WishState, formData: FormData): Promise<WishState> {
  const at = Date.now();
  const slug = str(formData.get("slug"), 80);
  const name = str(formData.get("name"), 80);
  const message = str(formData.get("message"), 1000);
  const anonymous = formData.get("anonymous") === "on";
  const fail = (m: string): WishState => ({ status: "error", message: m, name, message_: message, anonymous, at });

  if (str(formData.get("website"), 100)) return fail("Something went wrong. Please try again.");
  if (message.length < 2) return fail("Write your message first.");
  if (!anonymous && name.length < 2) return fail("Add your name, or tick “Post anonymously”.");

  // Sample pages show the flow without saving anything.
  if (samplePages.some((p) => p.slug === slug)) return { status: "done", who: anonymous ? null : name, anonymous, message, at };

  const supabase = getSupabase();
  if (!supabase) return fail("Messages aren’t available yet.");
  const { error } = await supabase.rpc("submit_wish", { p_slug: slug, p_name: anonymous ? null : name, p_anonymous: anonymous, p_message: message });
  if (error) {
    if (error.code === "54000") return fail("Lots of messages are coming in. Please try again in a minute.");
    if (error.code === "P0002") return fail("This page isn’t taking messages yet.");
    console.error("submit wish failed", error);
    return fail("We couldn’t post your message. Please try again.");
  }
  revalidatePath(`/e/${slug}`);
  return { status: "done", who: anonymous ? null : name, anonymous, message, at };
}

async function hostWish(formData: FormData) {
  const eventId = str(formData.get("event_id"), 36);
  await requireProfile(`/dashboard/events/${eventId}/wishes`);
  const supabase = await getServerSupabase();
  const id = str(formData.get("id"), 36);
  if (!supabase || !isId(id) || !isId(eventId)) return null;
  return { supabase, id, eventId };
}

async function refresh(supabase: NonNullable<Awaited<ReturnType<typeof getServerSupabase>>>, eventId: string) {
  revalidatePath(`/dashboard/events/${eventId}/wishes`);
  const { data } = await supabase.from("events").select("slug").eq("id", eventId).maybeSingle();
  if (data?.slug) revalidatePath(`/e/${data.slug}`);
}

export async function setWishHidden(formData: FormData) {
  const h = await hostWish(formData);
  if (!h) return;
  // RLS limits this to wishes on the host's own events.
  await h.supabase.from("wishes").update({ hidden: formData.get("hidden") === "true" }).eq("id", h.id).eq("event_id", h.eventId);
  await refresh(h.supabase, h.eventId);
}

export async function deleteWish(formData: FormData) {
  const h = await hostWish(formData);
  if (!h) return;
  await h.supabase.from("wishes").delete().eq("id", h.id).eq("event_id", h.eventId);
  await refresh(h.supabase, h.eventId);
}
