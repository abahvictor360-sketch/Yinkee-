"use client";

import { useEffect, useState } from "react";
import { getBrowserSupabase } from "@/lib/supabase/browser";

/** Whether a user is signed in, read in the browser. Null until known. */
export function useSignedIn(): boolean | null {
  const [signedIn, setSignedIn] = useState<boolean | null>(null);
  useEffect(() => {
    const supabase = getBrowserSupabase();
    if (!supabase) {
      queueMicrotask(() => setSignedIn(false));
      return;
    }
    let live = true;
    supabase.auth.getSession().then(({ data }) => live && setSignedIn(!!data.session));
    const { data } = supabase.auth.onAuthStateChange((_event, session) => setSignedIn(!!session));
    return () => {
      live = false;
      data.subscription.unsubscribe();
    };
  }, []);
  return signedIn;
}
