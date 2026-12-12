"use client";

import { useActionState } from "react";
import { CheckCircle2, Loader2, Mail, Phone } from "lucide-react";
import { requestQuote, type BookState } from "@/app/actions/book";
import { bookingEventTypes, bookingServices, site } from "@/lib/site";
import { WhatsAppIcon } from "../icons";

const initial: BookState = { status: "idle" };

export function Book() {
  const [state, action, pending] = useActionState(requestQuote, initial);
  const err = state.status === "error" ? state.fields ?? {} : {};

  return (
    <section id="book" className="bg-cream-100 py-20 sm:py-28">
      <div className="mx-auto grid max-w-7xl gap-14 px-5 sm:px-8 lg:grid-cols-[0.85fr_1.15fr] lg:gap-20">
        <div>
          <p className="eyebrow eyebrow-start">Book YIN</p>
          <h2 className="heading-display mt-5 text-4xl text-plum-900 sm:text-5xl">
            Tell us about your event
          </h2>
          <p className="mt-6 max-w-md leading-relaxed text-ink/75">
            Send the details and a planner will call you back within one working day, or reach us directly.
          </p>

          <ul className="mt-10 space-y-5">
            <li>
              <a href={`tel:${site.phoneIntl}`} className="group flex items-center gap-4">
                <span className="grid h-12 w-12 place-items-center rounded-full bg-plum-900 text-gold-300"><Phone className="h-5 w-5" /></span>
                <span>
                  <span className="block text-xs tracking-wide text-ink/55 uppercase">Call</span>
                  <span className="text-lg text-plum-900 group-hover:text-gold-600">{site.phone}</span>
                </span>
              </a>
            </li>
            <li>
              <a href={site.whatsapp} className="group flex items-center gap-4">
                <span className="grid h-12 w-12 place-items-center rounded-full bg-plum-900 text-gold-300"><WhatsAppIcon className="h-5 w-5" /></span>
                <span>
                  <span className="block text-xs tracking-wide text-ink/55 uppercase">WhatsApp</span>
                  <span className="text-lg text-plum-900 group-hover:text-gold-600">Chat with a planner</span>
                </span>
              </a>
            </li>
            <li>
              <a href={`mailto:${site.email}`} className="group flex items-center gap-4">
                <span className="grid h-12 w-12 place-items-center rounded-full bg-plum-900 text-gold-300"><Mail className="h-5 w-5" /></span>
                <span>
                  <span className="block text-xs tracking-wide text-ink/55 uppercase">Email</span>
                  <span className="text-lg text-plum-900 group-hover:text-gold-600">{site.email}</span>
                </span>
              </a>
            </li>
          </ul>
        </div>

        <div className="rounded-[2rem] bg-white p-6 shadow-2xl shadow-plum-900/10 ring-1 ring-plum-900/5 sm:p-10">
          {state.status === "ok" ? (
            <div className="flex min-h-[26rem] flex-col items-center justify-center text-center" role="status">
              <CheckCircle2 className="h-14 w-14 text-gold-500" strokeWidth={1.3} />
              <h3 className="heading-display mt-5 text-3xl text-plum-900">Request received</h3>
              <p className="mt-3 max-w-sm text-ink/70">
                A YIN planner will call {state.phone || "you"} within one working day to talk through your{" "}
                {state.eventType.toLowerCase() || "event"}.
              </p>
              <button type="button" onClick={() => window.location.reload()} className="btn-plum mt-8">
                Send another request
              </button>
            </div>
          ) : (
            <form action={action} className="grid gap-5 sm:grid-cols-2" noValidate>
              <h3 className="heading-display text-3xl text-plum-900 sm:col-span-2">Request a quote</h3>

              <input type="text" name="company" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden="true" />

              <Field label="Your name" error={err.name}>
                <input name="name" required autoComplete="name" className="field" placeholder="Blessing Adeyemi" />
              </Field>
              <Field label="Phone" error={err.phone}>
                <input name="phone" type="tel" required autoComplete="tel" className="field" placeholder="0803 000 0000" />
              </Field>
              <Field label="Event type" error={err.event_type}>
                <select name="event_type" defaultValue="Wedding" className="field">
                  {bookingEventTypes.map((t) => (
                    <option key={t}>{t}</option>
                  ))}
                </select>
              </Field>
              <Field label="Date" error={err.event_date}>
                <input name="event_date" type="date" className="field" />
              </Field>
              <Field label="Expected guests" error={err.guests}>
                <input name="guests" type="number" min={1} inputMode="numeric" className="field" placeholder="300" />
              </Field>
              <Field label="City">
                <input name="city" className="field" placeholder="Lagos" />
              </Field>

              <fieldset className="sm:col-span-2">
                <legend className="label">Services needed</legend>
                <div className="flex flex-wrap gap-2">
                  {bookingServices.map((s, i) => (
                    <label key={s} className="cursor-pointer">
                      <input type="checkbox" name="services" value={s} defaultChecked={i < 2} className="peer sr-only" />
                      <span className="inline-block rounded-full border border-plum-900/25 px-4 py-2 text-sm text-plum-900 transition peer-checked:border-plum-900 peer-checked:bg-plum-900 peer-checked:text-cream-50 peer-focus-visible:ring-3 peer-focus-visible:ring-gold-300">
                        {s}
                      </span>
                    </label>
                  ))}
                </div>
              </fieldset>

              <Field label="Anything else? (optional)" className="sm:col-span-2">
                <textarea name="message" rows={3} className="field resize-none" placeholder="Venue, colours, timings…" />
              </Field>

              {state.status === "error" && (
                <p className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-800 sm:col-span-2" role="alert">
                  {state.message}
                </p>
              )}

              <button type="submit" disabled={pending} className="btn-gold sm:col-span-2 disabled:opacity-60">
                {pending && <Loader2 className="h-4 w-4 animate-spin" />}
                {pending ? "Sending…" : "Request a call back"}
              </button>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}

function Field({
  label,
  error,
  className = "",
  children,
}: {
  label: string;
  error?: string;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <label className={`block ${className}`}>
      <span className="label">{label}</span>
      {children}
      {error && <span className="mt-1 block text-xs text-red-700">{error}</span>}
    </label>
  );
}
