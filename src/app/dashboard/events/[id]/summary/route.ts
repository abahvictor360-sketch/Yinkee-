import { notFound } from "next/navigation";
import { requireProfile } from "@/lib/auth";
import { getServerSupabase } from "@/lib/supabase/server";
import { eventAccess } from "@/lib/event-access";
import { loadSummaryEvents } from "@/lib/summary";
import { eventSummaryPdf } from "@/lib/summary-pdf";

/** A PDF of one event: overview, programme, messages, guest list and gifts. Owners and editors only. */
export async function GET(request: Request, { params }: RouteContext<"/dashboard/events/[id]/summary">) {
  const { id } = await params;
  const profile = await requireProfile(`/dashboard/events/${id}`);
  const supabase = await getServerSupabase();
  if (!supabase || !/^[0-9a-f-]{36}$/.test(id) || !(await eventAccess(supabase, id)).canManage) notFound();
  const [ev] = await loadSummaryEvents(supabase, [id], profile.id);
  if (!ev) notFound();
  const pdf = await eventSummaryPdf(ev, new URL(request.url).host);
  return new Response(new Uint8Array(pdf), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="${ev.slug}-summary.pdf"`,
      "Cache-Control": "private, no-store",
    },
  });
}
