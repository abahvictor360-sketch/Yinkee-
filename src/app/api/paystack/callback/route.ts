import { redirect } from "next/navigation";
import { paystackConfigured, verifyPayment } from "@/lib/paystack";
import { finishVerifiedPayment } from "@/lib/event-paid";

/** Paystack sends the host back here; we verify the payment with Paystack before publishing. */
export async function GET(request: Request) {
  const reference = new URL(request.url).searchParams.get("reference") ?? "";
  if (!paystackConfigured || !/^[\w-]{6,100}$/.test(reference)) redirect("/dashboard");
  return finishVerifiedPayment(await verifyPayment(reference), `Paystack ${reference}`);
}
