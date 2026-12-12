import Link from "next/link";
import { Lock } from "lucide-react";
import type { EventPage } from "@/lib/event-page";

/** Shown only to the host (or an admin) on an event page that is not live yet. */
export function DraftBar({ ev }: { ev: EventPage }) {
  if (!ev.draft) return null;
  const pending = ev.draft.status === "pending";
  return (
    <div role="status" className="fixed inset-x-3 bottom-3 z-50 mx-auto flex max-w-2xl flex-wrap items-center justify-between gap-3 rounded-2xl bg-cream-50 px-5 py-3 text-sm text-plum-900 shadow-[0_20px_50px_-15px_rgba(0,0,0,0.5)] ring-1 ring-plum-900/10 print:hidden">
      <p className="flex items-center gap-2">
        <Lock className="h-4 w-4 shrink-0 text-gold-700" />
        {pending ? "Preview. Only you can see this until we confirm your payment." : "Preview. Only you can see this page. Guests can’t open it or RSVP yet."}
      </p>
      {!pending && (
        <Link href={`/dashboard/events/${ev.draft.eventId}/publish`} className="btn-plum min-h-11">Pay to publish</Link>
      )}
    </div>
  );
}
