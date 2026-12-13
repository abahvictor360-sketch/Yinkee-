import { UserRound, X } from "lucide-react";
import { getServerSupabase } from "@/lib/supabase/server";
import { removeEditor } from "@/app/actions/editors";
import { Panel } from "@/components/dashboard/ui";
import { AddEditorForm } from "./add-editor-form";

export async function EditorsPanel({ eventId, title, isOwner }: { eventId: string; title: string; isOwner: boolean }) {
  const supabase = await getServerSupabase();
  if (!supabase) return null;
  const { data } = await supabase.from("event_editors").select("email, created_at").eq("event_id", eventId).order("created_at");
  const editors = (data ?? []) as { email: string }[];

  return (
    <Panel title="Editors" id="editors">
      <div className="rounded-[1.75rem] bg-white p-6 shadow-sm ring-1 ring-plum-900/5">
        <p className="text-sm text-ink/75">
          {isOwner
            ? "Let someone else help: editors can customise the page, send reminders, see RSVPs and messages, and confirm gifts. Only you can pay, delete the event or change editors."
            : "You’re an editor on this event. You can customise the page and manage guests. The owner handles payment."}
        </p>
        {editors.length > 0 && (
          <ul className="mt-5 divide-y divide-plum-900/10">
            {editors.map((e) => (
              <li key={e.email} className="flex items-center justify-between gap-3 py-3">
                <span className="flex min-w-0 items-center gap-3">
                  <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-cream-100 text-plum-900"><UserRound className="h-4 w-4" /></span>
                  <span className="truncate text-ink">{e.email}</span>
                </span>
                {isOwner && (
                  <form action={removeEditor}>
                    <input type="hidden" name="event_id" value={eventId} />
                    <input type="hidden" name="email" value={e.email} />
                    <button type="submit" aria-label={`Remove ${e.email}`} className="grid h-11 w-11 place-items-center rounded-full text-ink/60 hover:bg-red-50 hover:text-red-700">
                      <X className="h-4 w-4" />
                    </button>
                  </form>
                )}
              </li>
            ))}
          </ul>
        )}
        {isOwner && <AddEditorForm eventId={eventId} title={title} />}
      </div>
    </Panel>
  );
}
