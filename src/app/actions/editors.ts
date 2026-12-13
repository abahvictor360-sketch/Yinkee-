"use server";

import { revalidatePath } from "next/cache";
import { requireProfile } from "@/lib/auth";
import { getServerSupabase } from "@/lib/supabase/server";

export type EditorState = { status: "idle" } | { status: "added"; email: string; at: number } | { status: "error"; message: string; at: number };

const str = (v: FormDataEntryValue | null, max = 300) => (typeof v === "string" ? v.trim().slice(0, max) : "");
const isId = (s: string) => /^[0-9a-f-]{36}$/.test(s);

export async function addEditor(_prev: EditorState, formData: FormData): Promise<EditorState> {
  const at = Date.now();
  const eventId = str(formData.get("event_id"), 36);
  const profile = await requireProfile(`/dashboard/events/${eventId}`);
  const email = str(formData.get("email"), 254).toLowerCase();
  if (!isId(eventId)) return { status: "error", message: "Event not found.", at };
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return { status: "error", message: "Enter a valid email address.", at };
  if (email === profile.email.toLowerCase()) return { status: "error", message: "That’s your own email. You can already edit this event.", at };
  const supabase = await getServerSupabase();
  if (!supabase) return { status: "error", message: "The database is not connected yet.", at };
  // RLS allows this only for the event's owner (or an admin).
  const { error } = await supabase.from("event_editors").insert({ event_id: eventId, email, added_by: profile.id });
  if (error) {
    if (error.code === "23505") return { status: "error", message: "That person is already an editor.", at };
    if (error.code === "42501") return { status: "error", message: "Only the event owner can add editors.", at };
    console.error("add editor failed", error);
    return { status: "error", message: "We couldn’t add that editor. Please try again.", at };
  }
  revalidatePath(`/dashboard/events/${eventId}`);
  return { status: "added", email, at };
}

export async function removeEditor(formData: FormData) {
  const eventId = str(formData.get("event_id"), 36);
  await requireProfile(`/dashboard/events/${eventId}`);
  const email = str(formData.get("email"), 254).toLowerCase();
  const supabase = await getServerSupabase();
  if (!supabase || !isId(eventId) || !email) return;
  await supabase.from("event_editors").delete().eq("event_id", eventId).eq("email", email);
  revalidatePath(`/dashboard/events/${eventId}`);
}
