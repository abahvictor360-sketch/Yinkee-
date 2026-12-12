"use client";

import { useActionState, useTransition } from "react";
import { Loader2, MessageSquareText } from "lucide-react";
import { WhatsAppIcon } from "@/components/icons";
import { logWhatsAppReminder, sendSmsRemindersNow, type SmsState } from "@/app/actions/reminders";

/** Opens WhatsApp with the reminder ready, and records it. */
export function WhatsAppReminder({ eventId, rsvpId, href, name, sentBefore }: { eventId: string; rsvpId: string; href: string; name: string; sentBefore: boolean }) {
  const [pending, start] = useTransition();
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      onClick={() => start(() => logWhatsAppReminder(eventId, rsvpId))}
      className="inline-flex min-h-11 items-center gap-2 rounded-full border border-plum-900/25 px-4 text-sm font-medium whitespace-nowrap text-plum-900 transition hover:border-plum-900"
    >
      {pending ? <Loader2 className="h-4 w-4 animate-spin" /> : <WhatsAppIcon className="h-4 w-4" />}
      {sentBefore ? "Remind again" : "Remind"}
      <span className="sr-only"> {name} on WhatsApp</span>
    </a>
  );
}

export function SendSmsNow({ eventId, enabled }: { eventId: string; enabled: boolean }) {
  const [state, action, pending] = useActionState(sendSmsRemindersNow, { status: "idle" } as SmsState);
  return (
    <form action={action} className="flex flex-wrap items-center gap-3">
      <input type="hidden" name="event_id" value={eventId} />
      <button type="submit" name="scope" value="new" className="btn-plum" disabled={!enabled || pending}>
        {pending ? <Loader2 className="h-4 w-4 animate-spin" /> : <MessageSquareText className="h-4 w-4" />}
        SMS guests not yet reminded
      </button>
      <button
        type="submit"
        name="scope"
        value="all"
        disabled={!enabled || pending}
        className="inline-flex min-h-11 items-center gap-2 rounded-full border border-plum-900/25 px-5 text-sm font-medium text-plum-900 transition hover:border-plum-900 disabled:opacity-50"
      >
        SMS everyone
      </button>
      <p aria-live="polite" className="text-sm">
        {state.status === "done" && (
          <span className="text-plum-900">
            Sent {state.sent}
            {state.failed ? `, ${state.failed} failed` : ""}
            {state.skipped ? `, ${state.skipped} skipped` : ""}.
          </span>
        )}
        {state.status === "error" && <span className="text-red-800">{state.message}</span>}
      </p>
    </form>
  );
}
