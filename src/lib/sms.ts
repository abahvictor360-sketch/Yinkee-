import "server-only";

/**
 * SMS sending for guest reminders. Off until a provider key is set in the environment.
 * Termii (Nigeria): set TERMII_API_KEY, and TERMII_SENDER_ID once Termii approves a sender name.
 */
const termiiKey = process.env.TERMII_API_KEY ?? "";
const termiiSender = process.env.TERMII_SENDER_ID ?? "";

export const smsConfigured = Boolean(termiiKey);
export const smsProviderName = smsConfigured ? "Termii" : null;

export async function sendSms(to: string, message: string): Promise<{ ok: true } | { ok: false; error: string }> {
  if (!termiiKey) return { ok: false, error: "No SMS service is connected." };
  try {
    const res = await fetch("https://api.ng.termii.com/api/sms/send", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        api_key: termiiKey,
        to,
        from: termiiSender || "N-Alert",
        sms: message,
        type: "plain",
        channel: termiiSender ? "generic" : "dnd",
      }),
    });
    if (!res.ok) return { ok: false, error: `SMS service replied ${res.status}` };
    return { ok: true };
  } catch {
    return { ok: false, error: "Couldn’t reach the SMS service." };
  }
}
