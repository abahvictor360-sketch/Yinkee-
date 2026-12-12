import "server-only";
import { cookies } from "next/headers";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { createServerClient } from "@supabase/ssr";
import { supabaseConfigured, supabaseKey, supabaseUrl } from "./env";

/**
 * Stateless client with the public key, for anonymous writes such as quote requests.
 * Row Level Security decides what it may do. Null until the env vars are set.
 */
export function getSupabase(): SupabaseClient | null {
  if (!supabaseConfigured) return null;
  return createClient(supabaseUrl, supabaseKey, { auth: { persistSession: false } });
}

/** Client that acts as the signed-in user, using the auth cookies. Null until configured. */
export async function getServerSupabase(): Promise<SupabaseClient | null> {
  // Read cookies first so pages using this always render per request, even before keys are set.
  const cookieStore = await cookies();
  if (!supabaseConfigured) return null;
  return createServerClient(supabaseUrl, supabaseKey, {
    cookies: {
      getAll: () => cookieStore.getAll(),
      setAll: (list) => {
        try {
          for (const { name, value, options } of list) cookieStore.set(name, value, options);
        } catch {
          // Called from a Server Component, where cookies are read-only. The proxy refreshes them.
        }
      },
    },
  });
}
