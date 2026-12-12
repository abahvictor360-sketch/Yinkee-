import "server-only";

/** Online card and transfer payments through Paystack. Off until PAYSTACK_SECRET_KEY is set. */
const secret = process.env.PAYSTACK_SECRET_KEY ?? "";
export const paystackConfigured = Boolean(secret);

export async function startPayment(opts: { email: string; amountNaira: number; reference: string; callbackUrl: string; metadata: Record<string, string> }) {
  const res = await fetch("https://api.paystack.co/transaction/initialize", {
    method: "POST",
    headers: { Authorization: `Bearer ${secret}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      email: opts.email,
      amount: Math.round(opts.amountNaira * 100),
      currency: "NGN",
      reference: opts.reference,
      callback_url: opts.callbackUrl,
      metadata: opts.metadata,
    }),
  });
  const json = (await res.json().catch(() => null)) as { status?: boolean; data?: { authorization_url?: string } } | null;
  return json?.status && json.data?.authorization_url ? json.data.authorization_url : null;
}

export async function verifyPayment(reference: string) {
  const res = await fetch(`https://api.paystack.co/transaction/verify/${encodeURIComponent(reference)}`, {
    headers: { Authorization: `Bearer ${secret}` },
    cache: "no-store",
  });
  const json = (await res.json().catch(() => null)) as {
    status?: boolean;
    data?: { status?: string; amount?: number; currency?: string; metadata?: { event_id?: string } };
  } | null;
  const d = json?.data;
  if (!json?.status || d?.status !== "success" || d.currency !== "NGN") return null;
  return { amountNaira: (d.amount ?? 0) / 100, eventId: d.metadata?.event_id ?? "" };
}
