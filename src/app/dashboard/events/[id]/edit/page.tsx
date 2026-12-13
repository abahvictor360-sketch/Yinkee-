import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ArrowLeft } from "lucide-react";
import { Loading, PageTitle } from "@/components/dashboard/ui";
import { requireProfile } from "@/lib/auth";
import { getServerSupabase } from "@/lib/supabase/server";
import { eventAccess } from "@/lib/event-access";
import { eventTypes, type EventType } from "@/lib/event-options";
import { cleanGames, cleanSocials } from "@/lib/page-extras";
import { PageEditor, type EditorEvent } from "./editor";

export const metadata: Metadata = { title: "Customise your page" };

export default function EditEventPage({ params }: PageProps<"/dashboard/events/[id]/edit">) {
  return (
    <Suspense fallback={<Loading />}>
      <Editor params={params} />
    </Suspense>
  );
}

const arr = <T,>(v: unknown): T[] => (Array.isArray(v) ? (v as T[]) : []);

async function Editor({ params }: Pick<PageProps<"/dashboard/events/[id]/edit">, "params">) {
  const { id } = await params;
  const profile = await requireProfile(`/dashboard/events/${id}/edit`);
  const supabase = await getServerSupabase();
  if (!supabase || !/^[0-9a-f-]{36}$/.test(id)) notFound();

  const { data: e } = await supabase
    .from("events")
    .select("id, host_id, slug, type, title, subtitle, host_name, event_date, start_time, venue, city, address, intro, cover_url, gallery, story, people, programme, dress_note, colors, contacts, has_sides, sections_off, memory_photo_url, memory_caption, socials, games, confetti")
    .eq("id", id)
    .maybeSingle();
  if (!e || !(await eventAccess(supabase, e.id)).canManage) notFound();

  const ev: EditorEvent = {
    id: e.id,
    slug: e.slug,
    type: (eventTypes as readonly string[]).includes(e.type) ? (e.type as EventType) : "Other",
    title: e.title,
    subtitle: e.subtitle ?? "",
    host_name: e.host_name ?? "",
    date: e.event_date,
    time: e.start_time ? String(e.start_time).slice(0, 5) : "",
    venue: e.venue ?? "",
    city: e.city ?? "",
    address: e.address ?? "",
    intro: e.intro ?? "",
    cover: e.cover_url ?? "",
    gallery: arr<string>(e.gallery),
    story: arr(e.story),
    people: arr(e.people),
    programme: arr(e.programme),
    dressNote: e.dress_note ?? "",
    colors: arr(e.colors),
    contacts: arr(e.contacts),
    hasSides: !!e.has_sides,
    sectionsOff: arr<string>(e.sections_off),
    memoryPhoto: e.memory_photo_url ?? "",
    memoryCaption: e.memory_caption ?? "",
    socials: cleanSocials(e.socials),
    games: cleanGames(e.games),
    confetti: e.confetti !== false,
  };

  return (
    <div className="max-w-4xl">
      <Link href={`/dashboard/events/${e.id}`} className="mb-6 inline-flex min-h-11 items-center gap-2 text-sm text-ink/70 hover:text-plum-900">
        <ArrowLeft className="h-4 w-4" /> Host dashboard
      </Link>
      <PageTitle kicker={e.title} title="Customise your page" />
      <PageEditor ev={ev} userId={profile.id} />
    </div>
  );
}
