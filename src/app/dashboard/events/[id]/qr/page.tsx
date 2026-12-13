import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import QRCode from "qrcode";
import { ArrowLeft, ExternalLink, Info } from "lucide-react";
import { Loading, PageTitle } from "@/components/dashboard/ui";
import { requireProfile } from "@/lib/auth";
import { getServerSupabase } from "@/lib/supabase/server";
import { eventAccess } from "@/lib/event-access";
import { siteOrigin } from "@/lib/site-origin";
import { QrTools } from "./qr-tools";

export default function QrPage({ params }: PageProps<"/dashboard/events/[id]/qr">) {
  return (
    <Suspense fallback={<Loading />}>
      <Qr params={params} />
    </Suspense>
  );
}

const longDate = new Intl.DateTimeFormat("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });

async function Qr({ params }: Pick<PageProps<"/dashboard/events/[id]/qr">, "params">) {
  const { id } = await params;
  await requireProfile(`/dashboard/events/${id}/qr`);
  const supabase = await getServerSupabase();
  if (!supabase || !/^[0-9a-f-]{36}$/.test(id)) notFound();

  const { data: ev } = await supabase.from("events").select("id, host_id, slug, title, event_date, programme, sections_off").eq("id", id).maybeSingle();
  if (!ev || !(await eventAccess(supabase, ev.id)).canManage) notFound();

  const url = `${await siteOrigin()}/e/${ev.slug}/programme`;
  const colors = { dark: "#330c29", light: "#ffffff" };
  const [svg, png] = await Promise.all([
    QRCode.toString(url, { type: "svg", errorCorrectionLevel: "M", margin: 2, color: colors }),
    QRCode.toDataURL(url, { errorCorrectionLevel: "M", margin: 2, width: 1024, color: colors }),
  ]);
  const items = Array.isArray(ev.programme) ? ev.programme.filter((p: { item?: string }) => p?.item).length : 0;
  const dateLabel = longDate.format(new Date(`${ev.event_date}T12:00:00Z`));

  return (
    <div className="max-w-4xl">
      <Link href={`/dashboard/events/${id}`} className="mb-6 inline-flex min-h-11 items-center gap-2 text-sm text-ink/70 hover:text-plum-900 print:hidden">
        <ArrowLeft className="h-4 w-4" /> {ev.title}
      </Link>
      <div className="print:hidden">
        <PageTitle kicker="Order of programme" title="Programme QR code">
          <Link href={`/e/${ev.slug}/programme`} target="_blank" className="btn-plum">
            Open programme page <ExternalLink className="h-4 w-4" />
          </Link>
        </PageTitle>
        <p className="mt-3 max-w-2xl text-ink/70">
          Print this and put it at your event. Guests scan it with their phone camera to read the order of programme. Changes you make to the programme show up straight away, so you never need to print it again.
        </p>
        {items === 0 && (
          <p className="mt-4 flex items-start gap-3 rounded-2xl bg-gold-100 px-5 py-4 text-sm text-plum-900">
            <Info className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <span>
              Your programme is empty, so guests will see “The order of programme will be shared here soon.”{" "}
              <Link href={`/dashboard/events/${id}/edit`} className="font-medium underline">
                Add your programme
              </Link>
            </span>
          </p>
        )}
        <div className="mt-6">
          <QrTools svg={svg} png={png} title={ev.title} dateLabel={dateLabel} url={url} fileBase={ev.slug} />
        </div>
      </div>

      {/* The card: shown here as a preview, and the only thing printed. */}
      <div className="mt-8 flex justify-center print:mt-0 print:block">
        <div className="w-full max-w-md rounded-[2rem] border-2 border-gold-600 bg-cream-50 p-3 shadow-sm print:mx-auto print:max-w-none print:rounded-none print:border-0 print:shadow-none">
          <div className="rounded-[1.5rem] border border-gold-600/70 px-8 py-10 text-center print:rounded-none print:py-16">
            <p className="text-xs font-medium tracking-[0.28em] text-gold-700 uppercase">Order of programme</p>
            <h2 className="heading-display mt-4 text-4xl text-plum-900 italic print:text-6xl">{ev.title}</h2>
            <p className="mt-3 text-sm text-ink/75 print:text-lg">{dateLabel}</p>
            <div
              className="mx-auto mt-8 w-full max-w-[16rem] bg-white p-3 print:max-w-[22rem] [&>svg]:h-auto [&>svg]:w-full"
              role="img"
              aria-label={`QR code linking to ${url}`}
              dangerouslySetInnerHTML={{ __html: svg }}
            />
            <p className="mt-6 font-display text-2xl font-semibold text-plum-900 print:text-4xl">Scan with your phone camera</p>
            <p className="mt-1 text-xs break-all text-ink/60 print:text-sm">{url.replace(/^https?:\/\//, "")}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
