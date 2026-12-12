"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { getServerSupabase } from "@/lib/supabase/server";

export type AuthState = { status: "idle" } | { status: "error"; message: string; email: string } | { status: "check-email"; email: string };

const str = (v: FormDataEntryValue | null, max = 200) => (typeof v === "string" ? v.trim().slice(0, max) : "");

/** Only allow same-site relative paths after login. */
function safeNext(raw: string) {
  return raw.startsWith("/") && !raw.startsWith("//") ? raw : "/dashboard";
}

const notConnected = "Sign-in is not switched on yet: the database is still being connected.";

export async function signIn(_prev: AuthState, formData: FormData): Promise<AuthState> {
  const email = str(formData.get("email"), 254).toLowerCase();
  const password = str(formData.get("password"), 200);
  const next = safeNext(str(formData.get("next"), 200));
  if (!email || !password) return { status: "error", message: "Enter your email and password.", email };

  const supabase = await getServerSupabase();
  if (!supabase) return { status: "error", message: notConnected, email };

  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) {
    const message =
      error.code === "email_not_confirmed"
        ? "Please confirm your email first. We sent you a link when you signed up."
        : "That email and password don’t match.";
    return { status: "error", message, email };
  }
  redirect(next);
}

export async function signUp(_prev: AuthState, formData: FormData): Promise<AuthState> {
  const fullName = str(formData.get("full_name"), 120);
  const phone = str(formData.get("phone"), 30);
  const email = str(formData.get("email"), 254).toLowerCase();
  const password = str(formData.get("password"), 200);
  const next = safeNext(str(formData.get("next"), 200));

  if (fullName.length < 2) return { status: "error", message: "Enter your full name.", email };
  if (!/^\S+@\S+\.\S+$/.test(email)) return { status: "error", message: "Enter a valid email address.", email };
  if (password.length < 8) return { status: "error", message: "Use at least 8 characters for your password.", email };

  const supabase = await getServerSupabase();
  if (!supabase) return { status: "error", message: notConnected, email };

  const origin = (await headers()).get("origin") ?? "";
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: { full_name: fullName, phone },
      emailRedirectTo: `${origin}/auth/callback?next=${encodeURIComponent(next)}`,
    },
  });
  if (error) {
    const message =
      error.code === "user_already_exists"
        ? "An account with this email already exists. Sign in instead."
        : error.code === "weak_password"
          ? "Choose a stronger password."
          : "We couldn’t create your account just now. Please try again.";
    return { status: "error", message, email };
  }
  // With email confirmation on, there is no session until the link is clicked.
  if (!data.session) return { status: "check-email", email };
  redirect(next);
}

export async function signOut() {
  const supabase = await getServerSupabase();
  await supabase?.auth.signOut();
  redirect("/");
}
