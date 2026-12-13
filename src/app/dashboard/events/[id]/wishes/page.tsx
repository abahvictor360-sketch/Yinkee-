import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ArrowLeft, Eye, EyeOff, Trash2 } from "lucide-react";
import { Loading, PageTitle } from "@/components/dashboard/ui";
import { requireProfile } from "@/lib/auth";
import { getServerSupabase } from "@/lib/supabase/server";
import { eventAccess } from "@/lib/event-access";
import { eventTypes, type EventType } from "@/lib/event-options";
import { wishesCopy } from "@/lib/page-extras";
import { formatDateTime } from "@/lib/format";
import { deleteWish, setWishHidden } from "@/app/actions/wishes";

export default function WishesPage({ params }: PageProps<"/dashboard/events/[id]/wishes">) {
  return (
    <Suspense fallback={<Loading />}>
      <WishesList params={params} />
    </Suspense>
  );
}

type Wish = { id: string; name: string | null; anonymous: boolean; message: string; hidden: boolean; created_at: string };

async function WishesList({ params }: Pick<PageProps<"/dashboard/events/[id]/wishes">, "params">) {
  const { id } = await params;
  await requireProfile(`/dashboard/events/${id}/wishes`);
  const supabase = await getServerSupabase();
  if (!supabase || !/^[0-9a-f-]{36}$/.test(id)) notFound();
  const { data: ev } = await supabase.from("events").select("id, host_id, slug, type, title").eq("id", id).maybeSingle();
  if (!ev || !(await eventAccess(supabase, ev.id)).canManage) notFound();
  const { data } = await supabase.from("wishes").select("id, name, anonymous, message, hidden, created_at").eq("event_id", id).order("created_at", { ascending: false });
  const wishes = (data ?? []) as Wish[];
  const type = (eventTypes as readonly string[]).includes(ev.type) ? (ev.type as EventType) : "Other";
  const copy = wishesCopy[type];

  return (
    <div className="max-w-3xl">
      <Link href={`/dashboard/events/${id}`} className="mb-6 inline-flex min-h-11 items-center gap-2 text-sm text-ink/70 hover:text-plum-900">
        <ArrowLeft className="h-4 w-4" /> {ev.title}
      </Link>
      <PageTitle kicker={ev.title} title={copy.title} />
      <p className="mt-3 text-ink/75">
        {wishes.length} {wishes.length === 1 ? "message" : "messages"}. Hide any you don’t want on your page, or delete them for good. Anonymous messages carry no name, not even for you.
      </p>
      {wishes.length === 0 ? (
        <p className="mt-8 rounded-[1.75rem] border border-dashed border-plum-900/20 px-6 py-12 text-center text-ink/70">
          No messages yet. Guests write them on <Link href={`/e/${ev.slug}#wishes`} className="font-medium text-gold-700 underline">your page</Link>.
        </p>
      ) : (
        <ul className="mt-8 space-y-4">
          {wishes.map((w) => (
            <li key={w.id} className={`rounded-2xl bg-white p-5 shadow-sm ring-1 ring-plum-900/5 ${w.hidden ? "opacity-60" : ""}`}>
              <p className="leading-relaxed whitespace-pre-line text-ink/85">{w.message}</p>
              <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                <p className="text-sm">
                  <span className="font-medium text-plum-900">{w.anonymous ? "Anonymous" : w.name}</span>
                  <span className="text-ink/60"> · {formatDateTime(w.created_at)}</span>
                  {w.hidden && <span className="ml-2 rounded-full bg-cream-200 px-2 py-0.5 text-xs text-ink/75">Hidden</span>}
                </p>
                <div className="flex gap-2">
                  <form action={setWishHidden}>
                    <input type="hidden" name="id" value={w.id} />
                    <input type="hidden" name="event_id" value={id} />
                    <input type="hidden" name="hidden" value={String(!w.hidden)} />
                    <button type="submit" className="inline-flex min-h-11 items-center gap-2 rounded-full border border-plum-900/25 px-4 text-sm text-plum-900 hover:border-plum-900">
                      {w.hidden ? <><Eye className="h-4 w-4" /> Show</> : <><EyeOff className="h-4 w-4" /> Hide</>}
                    </button>
                  </form>
                  <form action={deleteWish}>
                    <input type="hidden" name="id" value={w.id} />
                    <input type="hidden" name="event_id" value={id} />
                    <button type="submit" aria-label="Delete message" className="grid h-11 w-11 place-items-center rounded-full text-ink/60 hover:bg-red-50 hover:text-red-700">
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </form>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
