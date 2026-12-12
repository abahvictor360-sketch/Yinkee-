import "server-only";

/** Online card, transfer and USSD payments through Flutterwave. Off until FLUTTERWAVE_SECRET_KEY is set. */
const secret = process.env.FLUTTERWAVE_SECRET_KEY ?? "";
export const flutterwaveConfigured = Boolean(secret);

/** The event id travels inside tx_ref, so the callback knows which event was paid for. */
export const flutterwaveRef = (eventId: string) => `yin-${eventId}-${Date.now()}`;
const eventIdFromRef = (ref: string) => /^yin-([0-9a-f-]{36})-\d+$/.exec(ref)?.[1] ?? "";

export async function startFlutterwavePayment(opts: { email: string; name: string; amountNaira: number; txRef: string; redirectUrl: string; title: string }) {
  const res = await fetch("https://api.flutterwave.com/v3/payments", {
    method: "POST",
    headers: { Authorization: `Bearer ${secret}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      tx_ref: opts.txRef,
      amount: opts.amountNaira,
      currency: "NGN",
      redirect_url: opts.redirectUrl,
      customer: { email: opts.email, name: opts.name || opts.email },
      customizations: { title: "YIN", description: opts.title },
    }),
  });
  const json = (await res.json().catch(() => null)) as { status?: string; data?: { link?: string } } | null;
  return json?.status === "success" && json.data?.link ? json.data.link : null;
}

/** Ask Flutterwave whether the transaction really succeeded; never trust the redirect's query string. */
export async function verifyFlutterwavePayment(transactionId: string, txRef: string) {
  const res = await fetch(`https://api.flutterwave.com/v3/transactions/${encodeURIComponent(transactionId)}/verify`, {
    headers: { Authorization: `Bearer ${secret}` },
    cache: "no-store",
  });
  const json = (await res.json().catch(() => null)) as {
    status?: string;
    data?: { status?: string; amount?: number; currency?: string; tx_ref?: string };
  } | null;
  const d = json?.data;
  if (json?.status !== "success" || d?.status !== "successful" || d.currency !== "NGN" || d.tx_ref !== txRef) return null;
  return { amountNaira: Number(d.amount ?? 0), eventId: eventIdFromRef(txRef) };
}
