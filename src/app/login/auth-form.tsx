"use client";

import { useActionState, useState } from "react";
import { Loader2, MailCheck } from "lucide-react";
import { signIn, signUp, type AuthState } from "@/app/actions/auth";

const initial: AuthState = { status: "idle" };

export function AuthForm({ next, linkError }: { next: string; linkError: boolean }) {
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [inState, inAction, inPending] = useActionState(signIn, initial);
  const [upState, upAction, upPending] = useActionState(signUp, initial);
  const state = mode === "signin" ? inState : upState;
  const pending = mode === "signin" ? inPending : upPending;

  if (upState.status === "check-email") {
    return (
      <div className="text-center" role="status">
        <MailCheck className="mx-auto h-12 w-12 text-gold-600" strokeWidth={1.3} />
        <h2 className="heading-display mt-4 text-3xl text-plum-900">Check your email</h2>
        <p className="mt-3 text-ink/75">
          We sent a confirmation link to <strong>{upState.email}</strong>. Open it to finish creating your account.
        </p>
      </div>
    );
  }

  const email = state.status === "error" ? state.email : "";

  return (
    <div>
      <div className="grid grid-cols-2 rounded-full bg-cream-200 p-1" role="group" aria-label="Sign in or create an account">
        {(["signin", "signup"] as const).map((m) => (
          <button
            key={m}
            type="button"
            aria-pressed={mode === m}
            onClick={() => setMode(m)}
            className={`min-h-11 rounded-full text-sm font-medium transition ${
              mode === m ? "bg-plum-900 text-cream-50 shadow" : "text-plum-900 hover:bg-cream-100"
            }`}
          >
            {m === "signin" ? "Sign in" : "Create an account"}
          </button>
        ))}
      </div>

      {linkError && state.status === "idle" && (
        <p className="mt-5 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-800" role="alert">
          That link has expired or was already used. Sign in, or create your account again.
        </p>
      )}

      <form key={mode} action={mode === "signin" ? inAction : upAction} className="mt-6 space-y-4" noValidate>
        <input type="hidden" name="next" value={next} />
        {mode === "signup" && (
          <>
            <label className="block">
              <span className="label">Full name</span>
              <input name="full_name" required autoComplete="name" className="field" />
            </label>
            <label className="block">
              <span className="label">Phone</span>
              <input name="phone" type="tel" autoComplete="tel" className="field" />
            </label>
          </>
        )}
        <label className="block">
          <span className="label">Email</span>
          <input name="email" type="email" required autoComplete="email" defaultValue={email} className="field" />
        </label>
        <label className="block">
          <span className="label">Password</span>
          <input
            name="password"
            type="password"
            required
            minLength={mode === "signup" ? 8 : undefined}
            autoComplete={mode === "signin" ? "current-password" : "new-password"}
            className="field"
          />
        </label>

        {state.status === "error" && (
          <p className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-800" role="alert">
            {state.message}
          </p>
        )}

        <button type="submit" disabled={pending} className="btn-gold w-full disabled:opacity-60">
          {pending && <Loader2 className="h-4 w-4 animate-spin" />}
          {mode === "signin" ? "Sign in" : "Create my account"}
        </button>
      </form>
    </div>
  );
}
