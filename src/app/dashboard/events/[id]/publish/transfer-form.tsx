"use client";

import { useActionState } from "react";
import { CheckCircle2, Loader2 } from "lucide-react";
import { reportTransfer, type TransferState } from "@/app/actions/event-payment";

export function TransferForm({ eventId }: { eventId: string }) {
  const [state, action, pending] = useActionState(reportTransfer, { status: "idle" } as TransferState);
  if (state.status === "sent") {
    return (
      <p role="status" className="flex items-center gap-2 rounded-xl bg-gold-100 px-4 py-3 text-sm text-plum-900">
        <CheckCircle2 className="h-4 w-4 text-gold-700" /> Thanks. We’ll confirm your payment and make your page live.
      </p>
    );
  }
  return (
    <form action={action} className="flex flex-wrap items-end gap-3">
      <input type="hidden" name="event_id" value={eventId} />
      <label className="block min-w-56 flex-1">
        <span className="label">Name on the transfer or its reference</span>
        <input name="ref" required maxLength={120} className="field" placeholder="e.g. Adaeze Okafor" />
      </label>
      <button type="submit" className="btn-plum" disabled={pending}>
        {pending && <Loader2 className="h-4 w-4 animate-spin" />}
        I’ve paid
      </button>
      {state.status === "error" && <p role="alert" className="w-full text-sm text-red-800">{state.message}</p>}
    </form>
  );
}
