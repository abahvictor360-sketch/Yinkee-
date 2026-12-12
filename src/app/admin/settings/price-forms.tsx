"use client";

import { useActionState } from "react";
import { CheckCircle2, Loader2 } from "lucide-react";
import { savePaymentAccount, savePlanningFees, saveVendorPrices, type SettingsSaveState } from "@/app/actions/admin-settings";

type Field = { name: string; label: string; value: number };

function PriceForm({ fields, action: serverAction, button }: { fields: Field[]; action: typeof savePlanningFees; button: string }) {
  const [state, action, pending] = useActionState(serverAction, { status: "idle" } as SettingsSaveState);
  return (
    <form action={action} className="p-5 sm:p-6">
      <div className="grid gap-4 sm:grid-cols-3 lg:grid-cols-5">
        {fields.map((f) => (
          <label key={f.name} className="block">
            <span className="label">{f.label}</span>
            <div className="relative">
              <span className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-ink/60">₦</span>
              <input name={f.name} defaultValue={f.value} inputMode="numeric" required className="field pl-8" />
            </div>
          </label>
        ))}
      </div>
      <div className="mt-5 flex flex-wrap items-center gap-4">
        <button type="submit" className="btn-plum" disabled={pending}>
          {pending && <Loader2 className="h-4 w-4 animate-spin" />}
          {button}
        </button>
        <p aria-live="polite" className="text-sm">
          {state.status === "saved" && (
            <span className="inline-flex items-center gap-1.5 text-plum-900"><CheckCircle2 className="h-4 w-4 text-gold-600" /> Saved. The site shows the new prices now.</span>
          )}
          {state.status === "error" && <span className="text-red-800">{state.message}</span>}
        </p>
      </div>
    </form>
  );
}

export function PlanningFeesForm({ fields }: { fields: Field[] }) {
  return <PriceForm fields={fields} action={savePlanningFees} button="Save planning fees" />;
}

export function VendorPricesForm({ fields }: { fields: Field[] }) {
  return <PriceForm fields={fields} action={saveVendorPrices} button="Save vendor plan prices" />;
}

export function PaymentAccountForm({ account }: { account: { bank: string; name: string; number: string } | null }) {
  const [state, action, pending] = useActionState(savePaymentAccount, { status: "idle" } as SettingsSaveState);
  return (
    <form action={action} className="p-5 sm:p-6">
      <p className="mb-4 text-sm text-ink/70">Hosts see this account on the publish page when they pay by transfer. Leave it empty to ask them to message you on WhatsApp.</p>
      <div className="grid gap-4 sm:grid-cols-3">
        <label className="block"><span className="label">Bank</span><input name="bank" defaultValue={account?.bank} maxLength={80} className="field" /></label>
        <label className="block"><span className="label">Account name</span><input name="name" defaultValue={account?.name} maxLength={120} className="field" /></label>
        <label className="block"><span className="label">Account number</span><input name="number" defaultValue={account?.number} inputMode="numeric" maxLength={12} className="field" /></label>
      </div>
      <div className="mt-5 flex flex-wrap items-center gap-4">
        <button type="submit" className="btn-plum" disabled={pending}>
          {pending && <Loader2 className="h-4 w-4 animate-spin" />}
          Save account
        </button>
        <p aria-live="polite" className="text-sm">
          {state.status === "saved" && <span className="inline-flex items-center gap-1.5 text-plum-900"><CheckCircle2 className="h-4 w-4 text-gold-600" /> Saved.</span>}
          {state.status === "error" && <span className="text-red-800">{state.message}</span>}
        </p>
      </div>
    </form>
  );
}
