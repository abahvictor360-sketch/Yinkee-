import { requireProfile } from "@/lib/auth";
import { getServerSupabase } from "@/lib/supabase/server";
import { loadProfileSummary } from "@/lib/summary";
import { profileSummaryPdf } from "@/lib/summary-pdf";

/** A PDF of everything on the signed-in user's account: events, messages, guests, gifts, date plans and budgets. */
export async function GET(request: Request) {
  const profile = await requireProfile("/dashboard");
  const supabase = await getServerSupabase();
  if (!supabase) return new Response("The database is not connected yet.", { status: 503 });
  const summary = await loadProfileSummary(supabase, profile);
  const pdf = await profileSummaryPdf(summary, new URL(request.url).host);
  return new Response(new Uint8Array(pdf), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="yin-summary.pdf"`,
      "Cache-Control": "private, no-store",
    },
  });
}
