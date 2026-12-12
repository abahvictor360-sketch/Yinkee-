import "server-only";
import { redirect } from "next/navigation";
import { getServerSupabase } from "./supabase/server";

export type Profile = {
  id: string;
  email: string;
  full_name: string | null;
  phone: string | null;
  role: "host" | "admin";
};

/** The signed-in user with their profile, or null. Verifies the token with Supabase Auth. */
export async function getCurrentProfile(): Promise<Profile | null> {
  const supabase = await getServerSupabase();
  if (!supabase) return null;
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) return null;
  const { data } = await supabase
    .from("profiles")
    .select("id, full_name, phone, role")
    .eq("id", auth.user.id)
    .maybeSingle();
  return {
    id: auth.user.id,
    email: auth.user.email ?? "",
    full_name: data?.full_name ?? null,
    phone: data?.phone ?? null,
    role: data?.role === "admin" ? "admin" : "host",
  };
}

export async function requireProfile(next = "/dashboard"): Promise<Profile> {
  const profile = await getCurrentProfile();
  if (!profile) redirect(`/login?next=${encodeURIComponent(next)}`);
  return profile;
}

export async function requireAdmin(): Promise<Profile> {
  const profile = await requireProfile("/admin");
  if (profile.role !== "admin") redirect("/dashboard");
  return profile;
}
