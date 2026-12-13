import "server-only";
import path from "node:path";
import { Document, Font, Page, StyleSheet, Text, View, renderToBuffer } from "@react-pdf/renderer";
import type { SummaryEvent, SummaryProfile } from "./summary";

const fonts = path.join(process.cwd(), "src/assets/fonts");
Font.register({ family: "Jost", fonts: [{ src: path.join(fonts, "Jost-Regular.ttf") }, { src: path.join(fonts, "Jost-SemiBold.ttf"), fontWeight: 600 }] });
// Cormorant carries the naira sign, so every amount is set in it.
Font.register({ family: "Cormorant", src: path.join(fonts, "CormorantGaramond-SemiBold.ttf") });
Font.registerHyphenationCallback((word) => [word]);

const plum = "#330c29";
const plumSoft = "#5b1a48";
const gold = "#8c6116";
const goldLine = "#d4a64a";
const cream = "#fbf6ee";
const ink = "#2a1724";
const muted = "#6f5a68";

const s = StyleSheet.create({
  page: { fontFamily: "Jost", fontSize: 9.5, color: ink, paddingTop: 36, paddingBottom: 48, paddingHorizontal: 40, lineHeight: 1.45 },
  band: { backgroundColor: plum, color: cream, marginHorizontal: -40, marginTop: -36, paddingHorizontal: 40, paddingTop: 30, paddingBottom: 24, marginBottom: 20 },
  brand: { fontFamily: "Cormorant", fontSize: 14, color: goldLine, letterSpacing: 4 },
  kicker: { fontSize: 8, letterSpacing: 2, color: goldLine, textTransform: "uppercase", marginTop: 14 },
  title: { fontFamily: "Cormorant", fontSize: 30, color: cream, marginTop: 4, lineHeight: 1.1 },
  sub: { fontSize: 9.5, color: "#e9dce4", marginTop: 6 },
  h2: { fontFamily: "Cormorant", fontSize: 17, color: plum, marginTop: 18, marginBottom: 8, paddingBottom: 4, borderBottomWidth: 0.75, borderBottomColor: goldLine },
  stats: { flexDirection: "row", gap: 8 },
  stat: { flexGrow: 1, flexBasis: 0, backgroundColor: cream, borderRadius: 6, paddingVertical: 10, paddingHorizontal: 9 },
  statV: { fontFamily: "Cormorant", fontSize: 17, color: plum, lineHeight: 1.15 },
  statL: { fontSize: 7.5, color: muted, marginTop: 5, lineHeight: 1.3 },
  row: { flexDirection: "row", borderBottomWidth: 0.5, borderBottomColor: "#eadfe6", paddingVertical: 5 },
  head: { flexDirection: "row", paddingVertical: 5, borderBottomWidth: 0.75, borderBottomColor: plumSoft },
  th: { fontSize: 7.5, fontWeight: 600, color: plumSoft, textTransform: "uppercase", letterSpacing: 0.8 },
  money: { fontFamily: "Cormorant", fontSize: 11 },
  wish: { backgroundColor: cream, borderLeftWidth: 2, borderLeftColor: goldLine, padding: 9, marginBottom: 6, borderRadius: 3 },
  wishFrom: { fontWeight: 600, color: plum, marginTop: 4, fontSize: 8.5 },
  note: { color: muted, fontSize: 8.5, fontWeight: 400 },
  empty: { color: muted, fontStyle: "normal", paddingVertical: 4 },
  footer: { position: "absolute", bottom: 22, left: 40, right: 40, flexDirection: "row", justifyContent: "space-between", fontSize: 7.5, color: muted },
});

const naira = (n: number) => `₦${Math.round(n).toLocaleString("en-NG")}`;
const day = (d: string) => new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "Africa/Lagos" }).format(new Date(d.length === 10 ? `${d}T12:00:00Z` : d));
const longDay = (d: string) => new Intl.DateTimeFormat("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(`${d}T12:00:00Z`));

function Footer({ label }: { label: string }) {
  return (
    <View style={s.footer} fixed>
      <Text>{label}</Text>
      <Text render={({ pageNumber, totalPages }) => `Page ${pageNumber} of ${totalPages}`} />
    </View>
  );
}

function Table<T>({ cols, rows, empty }: { cols: { label: string; w: number; cell: (r: T) => React.ReactNode }[]; rows: T[]; empty: string }) {
  if (!rows.length) return <Text style={s.empty}>{empty}</Text>;
  return (
    <View>
      <View style={s.head} fixed>
        {cols.map((c) => (
          <Text key={c.label} style={[s.th, { width: `${c.w}%` }]}>{c.label}</Text>
        ))}
      </View>
      {rows.map((r, i) => (
        <View key={i} style={s.row} wrap={false}>
          {cols.map((c) => (
            <View key={c.label} style={{ width: `${c.w}%`, paddingRight: 6 }}>{c.cell(r)}</View>
          ))}
        </View>
      ))}
    </View>
  );
}

const wishTitle = (type: string) => (type === "Burial" ? "Condolence messages" : type === "Wedding" ? "Well wishes" : type === "Birthday" ? "Birthday wishes" : "Messages");

function EventPages({ ev, origin, generated }: { ev: SummaryEvent; origin: string; generated: string }) {
  const yes = ev.rsvps.filter((r) => r.reply === "Yes");
  const attending = yes.reduce((n, r) => n + r.party, 0);
  const confirmed = ev.gifts.filter((g) => g.status === "confirmed");
  const received = confirmed.reduce((n, g) => n + g.amount, 0);
  const pending = ev.gifts.filter((g) => g.status !== "confirmed").reduce((n, g) => n + g.amount, 0);
  const shown = ev.wishes.filter((w) => !w.hidden);
  const place = [ev.venue, ev.city].filter(Boolean).join(", ");
  const stats = [
    { v: String(attending), l: `guests attending · ${ev.rsvps.length} RSVPs` },
    { v: naira(received), l: `received · ${confirmed.length} ${confirmed.length === 1 ? "gift" : "gifts"}` },
    { v: naira(pending), l: "awaiting confirmation" },
    { v: String(shown.length), l: wishTitle(ev.type).toLowerCase() },
    ...(ev.type !== "Burial" ? [{ v: ev.celebrations.toLocaleString("en-NG"), l: "celebrations" }] : []),
  ];

  return (
    <Page size="A4" style={s.page}>
      <View style={s.band}>
        <Text style={s.brand}>YIN</Text>
        <Text style={s.kicker}>{ev.type} · Event summary</Text>
        <Text style={s.title}>{ev.title}</Text>
        <Text style={s.sub}>
          {longDay(ev.date)}{ev.time ? `, ${ev.time}` : ""}{place ? ` · ${place}` : ""}
        </Text>
        <Text style={[s.sub, { color: goldLine }]}>
          {origin}/e/{ev.slug} · {ev.live ? "Live" : "Not live yet"} · You are the {ev.role.toLowerCase()}
        </Text>
      </View>

      <View style={s.stats}>
        {stats.map((x) => (
          <View key={x.l} style={s.stat}>
            <Text style={s.statV}>{x.v}</Text>
            <Text style={s.statL}>{x.l}</Text>
          </View>
        ))}
      </View>

      {ev.programme.length > 0 && (
        <View>
          <Text style={s.h2}>Programme</Text>
          {ev.programme.map((p, i) => (
            <View key={i} style={[s.row, { borderBottomColor: "#f1e8ee" }]} wrap={false}>
              <Text style={{ width: "18%", color: gold, fontWeight: 600 }}>{p.time}</Text>
              <Text style={{ width: "82%" }}>{p.item}</Text>
            </View>
          ))}
        </View>
      )}

      <Text style={s.h2}>{wishTitle(ev.type)}</Text>
      {shown.length ? (
        shown.map((w, i) => (
          <View key={i} style={s.wish} wrap={false}>
            <Text>{w.message}</Text>
            <Text style={s.wishFrom}>
              {w.from} <Text style={s.note}>· {day(w.at)}</Text>
            </Text>
          </View>
        ))
      ) : (
        <Text style={s.empty}>No messages yet.</Text>
      )}
      {ev.wishes.length > shown.length && <Text style={s.note}>{ev.wishes.length - shown.length === 1 ? "1 hidden message is" : `${ev.wishes.length - shown.length} hidden messages are`} not shown.</Text>}

      <Text style={s.h2}>Guest list</Text>
      <Table
        rows={ev.rsvps}
        empty="No RSVPs yet."
        cols={[
          { label: "Name", w: 30, cell: (r) => <Text>{r.name}</Text> },
          { label: "Reply", w: 12, cell: (r) => <Text>{r.reply}</Text> },
          { label: "Party", w: 9, cell: (r) => <Text>{r.party}</Text> },
          { label: "Code", w: 14, cell: (r) => <Text>{r.code ?? "—"}</Text> },
          { label: "Note", w: 35, cell: (r) => <Text style={s.note}>{[r.side, r.note].filter(Boolean).join(" · ") || "—"}</Text> },
        ]}
      />

      <Text style={s.h2}>Gifts and contributions</Text>
      <Table
        rows={ev.gifts}
        empty="No contributions yet."
        cols={[
          { label: "From", w: 26, cell: (g) => <Text>{g.from}</Text> },
          { label: "Amount", w: 16, cell: (g) => <Text style={s.money}>{naira(g.amount)}</Text> },
          { label: "Status", w: 14, cell: (g) => <Text>{g.status === "confirmed" ? "Received" : "Pending"}</Text> },
          { label: "Message", w: 30, cell: (g) => <Text style={s.note}>{g.message || "—"}</Text> },
          { label: "Date", w: 14, cell: (g) => <Text style={s.note}>{day(g.at)}</Text> },
        ]}
      />

      <Footer label={`${ev.title} · Generated ${generated} by YIN`} />
    </Page>
  );
}

export async function eventSummaryPdf(ev: SummaryEvent, origin: string) {
  const generated = day(new Date().toISOString());
  return renderToBuffer(
    <Document title={`${ev.title} summary`} author="YIN" creator="YIN">
      <EventPages ev={ev} origin={origin} generated={generated} />
    </Document>,
  );
}

export async function profileSummaryPdf(p: SummaryProfile, origin: string) {
  const generated = day(new Date().toISOString());
  const totalGuests = p.events.reduce((n, e) => n + e.rsvps.filter((r) => r.reply === "Yes").reduce((m, r) => m + r.party, 0), 0);
  const totalReceived = p.events.reduce((n, e) => n + e.gifts.filter((g) => g.status === "confirmed").reduce((m, g) => m + g.amount, 0), 0);
  const totalWishes = p.events.reduce((n, e) => n + e.wishes.length, 0);
  const totalCheers = p.events.reduce((n, e) => n + e.celebrations, 0);

  return renderToBuffer(
    <Document title={`${p.name} · YIN summary`} author="YIN" creator="YIN">
      <Page size="A4" style={s.page}>
        <View style={s.band}>
          <Text style={s.brand}>YIN</Text>
          <Text style={s.kicker}>Account summary</Text>
          <Text style={s.title}>{p.name}</Text>
          <Text style={s.sub}>{p.email} · {generated}</Text>
        </View>

        <View style={s.stats}>
          {[
            { v: String(p.events.length), l: "events" },
            { v: String(totalGuests), l: "guests attending" },
            { v: naira(totalReceived), l: "gifts received" },
            { v: String(totalWishes), l: "messages" },
            { v: totalCheers.toLocaleString("en-NG"), l: "celebrations" },
          ].map((x) => (
            <View key={x.l} style={s.stat}>
              <Text style={s.statV}>{x.v}</Text>
              <Text style={s.statL}>{x.l}</Text>
            </View>
          ))}
        </View>

        <Text style={s.h2}>Events</Text>
        <Table
          rows={p.events}
          empty="No events yet."
          cols={[
            { label: "Event", w: 34, cell: (e) => <Text>{e.title}</Text> },
            { label: "Type", w: 14, cell: (e) => <Text>{e.type}</Text> },
            { label: "Date", w: 16, cell: (e) => <Text>{day(e.date)}</Text> },
            { label: "Status", w: 14, cell: (e) => <Text>{e.live ? "Live" : "Not live"}</Text> },
            { label: "You are", w: 12, cell: (e) => <Text>{e.role}</Text> },
            { label: "RSVPs", w: 10, cell: (e) => <Text>{e.rsvps.length}</Text> },
          ]}
        />

        <Text style={s.h2}>Date plans</Text>
        {p.dates.length ? (
          p.dates.map((d, i) => (
            <View key={i} style={s.wish} wrap={false}>
              <Text style={{ fontWeight: 600, color: plum }}>
                {d.title}{d.partner ? ` · with ${d.partner}` : ""}{d.date ? ` · ${day(d.date)}` : ""}
              </Text>
              <Text style={s.note}>{d.chosen ? `Chosen: ${d.picks.map((x) => `${x.category} – ${x.label}`).join(", ") || "—"}` : "Waiting for your partner to choose."}</Text>
            </View>
          ))
        ) : (
          <Text style={s.empty}>No date plans yet.</Text>
        )}

        <Text style={s.h2}>Budgets</Text>
        <Table
          rows={p.budgets}
          empty="No saved budgets yet."
          cols={[
            { label: "Budget", w: 32, cell: (b) => <Text>{b.title}</Text> },
            { label: "Guests", w: 12, cell: (b) => <Text>{b.guests}</Text> },
            { label: "Estimated", w: 19, cell: (b) => <Text style={s.money}>{naira(b.estimated)}</Text> },
            { label: "Expected", w: 19, cell: (b) => <Text style={s.money}>{naira(b.expected)}</Text> },
            { label: "Paid", w: 18, cell: (b) => <Text style={s.money}>{naira(b.paid)}</Text> },
          ]}
        />
        <Footer label={`${p.name} · Generated ${generated} by YIN`} />
      </Page>
      {p.events.map((ev) => (
        <EventPages key={ev.id} ev={ev} origin={origin} generated={generated} />
      ))}
    </Document>,
  );
}
