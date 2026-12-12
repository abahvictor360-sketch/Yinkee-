import { redirect } from "next/navigation";
import { flutterwaveConfigured, verifyFlutterwavePayment } from "@/lib/flutterwave";
import { finishVerifiedPayment } from "@/lib/event-paid";

/** Flutterwave sends the host back here; we verify the transaction with Flutterwave before publishing. */
export async function GET(request: Request) {
  const q = new URL(request.url).searchParams;
  const txRef = q.get("tx_ref") ?? "";
  const transactionId = q.get("transaction_id") ?? "";
  const eventId = /^yin-([0-9a-f-]{36})-\d+$/.exec(txRef)?.[1];
  if (!flutterwaveConfigured || !eventId) redirect("/dashboard");
  if (q.get("status") === "cancelled" || !/^\d{1,20}$/.test(transactionId)) redirect(`/dashboard/events/${eventId}/publish?error=cancelled`);
  return finishVerifiedPayment(await verifyFlutterwavePayment(transactionId, txRef), `Flutterwave ${transactionId}`);
}
