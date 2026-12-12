"use client";

import { useActionState, useState } from "react";
import { CheckCircle2, Loader2 } from "lucide-react";
import { saveReminderSettings, type SettingsState } from "@/app/actions/reminders";
import { defaultReminder, reminderTags } from "@/lib/reminders";

type Props = { eventId: string; auto: boolean; days: number; message: string | null; sample: Record<string, string> };

export function SettingsForm({ eventId, auto, days, message, sample }: Props) {
  const [state, action, pending] = useActionState(saveReminderSettings, { status: "idle" } as SettingsState);
  const [on, setOn] = useState(auto);
  const [text, setText] = useState(message ?? defaultReminder);
  const preview = text.replace(/\{(name|event|date|venue|code|link)\}/g, (t) => sample[t] ?? t);

  return (
    <form action={action} className="space-y-6">
      <input type="hidden" name="event_id" value={eventId} />

      <label className="flex min-h-11 cursor-pointer items-start gap-4 rounded-2xl bg-cream-50 p-4 ring-1 ring-plum-900/10">
        <input type="checkbox" name="auto" checked={on} onChange={(e) => setOn(e.target.checked)} className="mt-1 h-5 w-5 accent-plum-800" />
        <span>
          <span className="block font-medium text-plum-900">Send reminders automatically</span>
          <span className="block text-sm text-ink/70">Every guest who said Yes or Maybe and left a phone number gets one reminder by SMS, once.</span>
        </span>
      </label>

      <label className="block max-w-xs">
        <span className="label">Days before the event</span>
        <select name="days" defaultValue={String(days)} className="field">
          {Array.from({ length: 14 }, (_, i) => i + 1).map((n) => (
            <option key={n} value={n}>
              {n} {n === 1 ? "day" : "days"} before
            </option>
          ))}
        </select>
      </label>

      <div>
        <label className="block">
          <span className="label">Reminder message</span>
          <textarea name="message" rows={4} maxLength={600} className="field" value={text} onChange={(e) => setText(e.target.value)} />
        </label>
        <p className="mt-2 text-xs text-ink/65">
          These fill in for each guest:{" "}
          {reminderTags.map((t, i) => (
            <span key={t.tag}>
              <button type="button" className="font-mono text-gold-700 underline-offset-2 hover:underline" onClick={() => setText((s) => `${s}${s.endsWith(" ") ? "" : " "}${t.tag}`)}>
                {t.tag}
              </button>{" "}
              {t.l}
              {i < reminderTags.length - 1 ? " · " : ""}
            </span>
          ))}
        </p>
      </div>

      <div className="rounded-2xl bg-plum-900 p-5 text-sm text-cream-50">
        <p className="text-xs font-medium tracking-[0.2em] text-gold-300 uppercase">Preview</p>
        <p className="mt-2 leading-relaxed whitespace-pre-line">{preview}</p>
      </div>

      <div className="flex flex-wrap items-center gap-4">
        <button type="submit" className="btn-gold" disabled={pending}>
          {pending && <Loader2 className="h-4 w-4 animate-spin" />}
          Save reminder settings
        </button>
        <p aria-live="polite" className="text-sm">
          {state.status === "saved" && (
            <span className="inline-flex items-center gap-1.5 text-plum-900">
              <CheckCircle2 className="h-4 w-4 text-gold-600" /> Saved
            </span>
          )}
          {state.status === "error" && <span className="text-red-800">{state.message}</span>}
        </p>
      </div>
    </form>
  );
}
