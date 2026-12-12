"use client";

import { useActionState, useEffect, useRef } from "react";
import { CheckCircle2, Loader2 } from "lucide-react";
import { sendEnquiry, type EnquiryState } from "@/app/actions/vendors";

const eventTypes = ["Wedding", "Child naming", "Burial", "Birthday", "Date", "Other"];

export function EnquiryForm({ slug, vendorName }: { slug: string; vendorName: string }) {
  const [state, action, pending] = useActionState(sendEnquiry, { status: "idle" } as EnquiryState);
  const done = useRef<HTMLDivElement>(null);
  const err = state.status === "error" ? state : null;
  const v = err?.values;

  useEffect(() => {
    if (state.status === "done") done.current?.focus();
    if (state.status === "error") document.getElementById("enquiry-error")?.focus();
  }, [state]);

  if (state.status === "done") {
    return (
      <div ref={done} tabIndex={-1} role="status" className="py-6 text-center outline-none">
        <CheckCircle2 className="mx-auto h-10 w-10 text-gold-600" aria-hidden="true" />
        <p className="heading-display mt-3 text-3xl text-plum-900">Sent, {state.name.split(" ")[0]}</p>
        <p className="mt-2 text-ink/70">{vendorName} will get back to you on the number you gave.</p>
      </div>
    );
  }

  return (
    <form key={err?.attempt ?? 0} action={action} noValidate className="space-y-4">
      <input type="hidden" name="slug" value={slug} />
      <input type="text" name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden="true" />
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block">
          <span className="label">Your name</span>
          <input name="name" defaultValue={v?.name} className="field" required maxLength={120} autoComplete="name" />
        </label>
        <label className="block">
          <span className="label">Phone</span>
          <input name="phone" type="tel" defaultValue={v?.phone} className="field" required maxLength={30} autoComplete="tel" />
        </label>
        <label className="block">
          <span className="label">Event</span>
          <select name="event_type" defaultValue={v?.event_type ?? ""} className="field">
            <option value="">Choose (optional)</option>
            {eventTypes.map((t) => <option key={t}>{t}</option>)}
          </select>
        </label>
        <label className="block">
          <span className="label">Event date (optional)</span>
          <input name="event_date" type="date" defaultValue={v?.event_date} className="field" />
        </label>
      </div>
      <label className="block">
        <span className="label">What do you need?</span>
        <textarea name="message" rows={4} defaultValue={v?.message} className="field" required maxLength={1000} placeholder="e.g. A 2-tier cake for 150 guests in Ikeja." />
      </label>
      {err && (
        <p id="enquiry-error" tabIndex={-1} role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-800 outline-none">{err.message}</p>
      )}
      <button type="submit" className="btn-gold w-full sm:w-auto" disabled={pending}>
        {pending && <Loader2 className="h-4 w-4 animate-spin" />}
        Send enquiry
      </button>
    </form>
  );
}
