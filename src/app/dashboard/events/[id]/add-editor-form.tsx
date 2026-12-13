"use client";

import { useActionState, useSyncExternalStore } from "react";
import { CheckCircle2, Loader2, UserPlus } from "lucide-react";
import { addEditor, type EditorState } from "@/app/actions/editors";
import { WhatsAppIcon } from "@/components/icons";

const noop = () => () => {};

export function AddEditorForm({ eventId, title }: { eventId: string; title: string }) {
  const [state, action, pending] = useActionState(addEditor, { status: "idle" } as EditorState);
  const origin = useSyncExternalStore(noop, () => window.location.origin, () => "");
  const link = `${origin}/login?next=${encodeURIComponent(`/dashboard/events/${eventId}`)}`;
  const invite = state.status === "added" ? `Hi! I’ve added you as an editor for “${title}” on YIN. Sign in or create an account with ${state.email} here: ${link}` : "";

  return (
    <div className="mt-5 border-t border-plum-900/10 pt-5">
      <form key={state.status === "added" ? state.at : 0} action={action} className="flex flex-wrap items-end gap-3">
        <input type="hidden" name="event_id" value={eventId} />
        <label className="block min-w-60 flex-1">
          <span className="label">Their email address</span>
          <input name="email" type="email" required autoComplete="off" placeholder="name@example.com" className="field" />
        </label>
        <button type="submit" disabled={pending} className="btn-plum">
          {pending ? <Loader2 className="h-4 w-4 animate-spin" /> : <UserPlus className="h-4 w-4" />} Add editor
        </button>
      </form>
      <div aria-live="polite">
        {state.status === "error" && <p role="alert" className="mt-3 text-sm text-red-800">{state.message}</p>}
        {state.status === "added" && (
          <div className="mt-4 rounded-2xl bg-cream-50 p-4 ring-1 ring-plum-900/10">
            <p className="flex items-center gap-2 text-sm font-medium text-plum-900"><CheckCircle2 className="h-4 w-4 text-gold-600" /> {state.email} can now edit this event.</p>
            <p className="mt-1 text-sm text-ink/70">Let them know. They sign in or create an account with that email, and the event appears in their dashboard.</p>
            <a href={`https://wa.me/?text=${encodeURIComponent(invite)}`} target="_blank" rel="noopener noreferrer" className="mt-3 inline-flex min-h-11 items-center gap-2 text-sm font-medium text-gold-700 hover:underline">
              <WhatsAppIcon className="h-4 w-4" /> Send them the link on WhatsApp
            </a>
          </div>
        )}
      </div>
    </div>
  );
}
