"use client";

import Image from "next/image";
import { useActionState, useEffect, useRef, useState } from "react";
import { CheckCircle2, ImagePlus, Loader2, Plus, X } from "lucide-react";
import { getBrowserSupabase } from "@/lib/supabase/browser";
import { saveVendor, type VendorState, type VendorValues } from "@/app/actions/vendors";
import { planIds, vendorCategories, vendorPlans, type PlanId } from "@/lib/vendors";
import { formatNaira } from "@/lib/format";

type Props = { userId: string; initial: VendorValues; approvedPlan: PlanId | null; isNew: boolean; prices: Record<PlanId, number> };

let k = 1;
const key = () => k++;

export function VendorForm(props: Props) {
  const [state, action, pending] = useActionState(saveVendor, { status: "idle" } as VendorState);
  const formKey = state.status === "idle" ? 0 : state.at;
  return <FormInner key={formKey} {...props} state={state} action={action} pending={pending} />;
}

function FormInner({
  userId,
  initial,
  approvedPlan,
  isNew,
  prices,
  state,
  action,
  pending,
}: Props & { state: VendorState; action: (fd: FormData) => void; pending: boolean }) {
  const v = state.status === "error" ? state.values : initial;
  const [services, setServices] = useState(() => (v.services.length ? v.services : [{ name: "", price: "" }]).map((s) => ({ ...s, key: key() })));
  const [cover, setCover] = useState(v.cover_url);
  const [photos, setPhotos] = useState(v.photos);
  const [plan, setPlan] = useState<PlanId>(v.requested_plan);
  const [uploading, setUploading] = useState<"cover" | "photos" | null>(null);
  const [uploadError, setUploadError] = useState("");
  const status = useRef<HTMLParagraphElement>(null);
  const maxPhotos = Math.max(vendorPlans[plan].photos, vendorPlans[approvedPlan ?? "starter"].photos);

  useEffect(() => {
    if (state.status !== "idle") status.current?.focus();
  }, [state]);

  async function upload(files: FileList | null, kind: "cover" | "photos") {
    setUploadError("");
    const supabase = getBrowserSupabase();
    if (!supabase || !files?.length) return;
    const room = kind === "cover" ? 1 : maxPhotos - photos.length;
    const picked = Array.from(files).slice(0, Math.max(0, room));
    if (!picked.length) return setUploadError(`Your plan allows up to ${maxPhotos} photos.`);
    setUploading(kind);
    const urls: string[] = [];
    for (const f of picked) {
      if (!["image/jpeg", "image/png", "image/webp"].includes(f.type)) {
        setUploadError("Photos must be JPG, PNG or WebP.");
        continue;
      }
      if (f.size > 5 * 1024 * 1024) {
        setUploadError("Each photo must be under 5 MB.");
        continue;
      }
      const ext = f.type === "image/png" ? "png" : f.type === "image/webp" ? "webp" : "jpg";
      const path = `${userId}/vendor/${crypto.randomUUID()}.${ext}`;
      const { error } = await supabase.storage.from("event-media").upload(path, f, { contentType: f.type, cacheControl: "31536000" });
      if (error) {
        setUploadError("A photo didn’t upload. Please try again.");
        continue;
      }
      urls.push(supabase.storage.from("event-media").getPublicUrl(path).data.publicUrl);
    }
    if (kind === "cover" && urls[0]) setCover(urls[0]);
    if (kind === "photos") setPhotos((p) => [...p, ...urls].slice(0, maxPhotos));
    setUploading(null);
  }

  return (
    <form action={action} className="mt-8 space-y-6">
      <input type="hidden" name="cover_url" value={cover} />
      {photos.map((p) => (
        <input key={p} type="hidden" name="photos" value={p} />
      ))}

      <Card title="Your business">
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Business name" className="sm:col-span-2">
            <input name="business_name" defaultValue={v.business_name} className="field" required maxLength={120} placeholder="e.g. Sweet Crumbs Cakes" />
          </Field>
          <Field label="What you do">
            <select name="category" defaultValue={v.category || ""} className="field" required>
              <option value="" disabled>Choose one</option>
              {vendorCategories.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </Field>
          <Field label="City">
            <input name="city" defaultValue={v.city} className="field" required maxLength={80} placeholder="e.g. Lagos" />
          </Field>
          <Field label="About your business" className="sm:col-span-2">
            <textarea name="about" defaultValue={v.about} rows={4} maxLength={1500} className="field" placeholder="What you offer, your style, how long you’ve been doing it." />
          </Field>
          <Field label="Your page link (optional)" className="sm:col-span-2">
            <div className="flex items-center gap-2">
              <span className="shrink-0 text-sm text-ink/60">/vendors/</span>
              <input name="slug" defaultValue={v.slug} className="field" maxLength={60} placeholder="sweet-crumbs" pattern="[a-z0-9-]*" />
            </div>
          </Field>
        </div>
      </Card>

      <Card title="Services and prices" note="List what you offer and what it costs. Prices are shown in naira.">
        <Field label="Starting price (₦, optional)" className="max-w-xs">
          <input name="starting_price" inputMode="numeric" defaultValue={v.starting_price} className="field" placeholder="e.g. 25000" />
        </Field>
        <ul className="mt-5 space-y-3">
          {services.map((s, i) => (
            <li key={s.key} className="grid gap-2 sm:grid-cols-[1fr_12rem_auto]">
              <input name="svc-name" defaultValue={s.name} className="field" maxLength={80} placeholder="e.g. 3-tier wedding cake" aria-label={`Service ${i + 1}`} />
              <input name="svc-price" defaultValue={s.price} className="field" maxLength={40} placeholder="e.g. ₦150,000" aria-label={`Service ${i + 1} price`} />
              <button
                type="button"
                aria-label={`Remove service ${i + 1}`}
                className="grid h-11 w-11 place-items-center justify-self-end rounded-full text-ink/60 hover:bg-plum-900/5 hover:text-plum-900"
                onClick={() => setServices((list) => (list.length > 1 ? list.filter((x) => x.key !== s.key) : [{ name: "", price: "", key: key() }]))}
              >
                <X className="h-4 w-4" />
              </button>
            </li>
          ))}
        </ul>
        {services.length < 12 && (
          <button type="button" className="mt-3 inline-flex min-h-11 items-center gap-2 text-sm font-medium text-gold-700 hover:text-plum-900" onClick={() => setServices((l) => [...l, { name: "", price: "", key: key() }])}>
            <Plus className="h-4 w-4" /> Add a service
          </button>
        )}
      </Card>

      <Card title="Contact" note="Hosts reach you here.">
        <div className="grid gap-5 sm:grid-cols-3">
          <Field label="Phone">
            <input name="phone" type="tel" defaultValue={v.phone} className="field" required maxLength={30} placeholder="0803 000 0000" />
          </Field>
          <Field label="WhatsApp (optional)">
            <input name="whatsapp" type="tel" defaultValue={v.whatsapp} className="field" maxLength={30} placeholder="Same as phone if empty" />
          </Field>
          <Field label="Instagram (optional)">
            <input name="instagram" defaultValue={v.instagram} className="field" maxLength={60} placeholder="yourbrand" />
          </Field>
        </div>
      </Card>

      <Card title="Photos" note={`A main photo plus up to ${maxPhotos} more on your plan. JPG, PNG or WebP, under 5 MB each.`}>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div className="relative col-span-2 aspect-[4/3] overflow-hidden rounded-2xl bg-cream-100 ring-1 ring-plum-900/10 sm:row-span-2">
            {cover ? (
              <>
                <Image src={cover} alt="Main photo" fill sizes="(min-width: 640px) 50vw, 100vw" className="object-cover" />
                <RemoveButton label="Remove main photo" onClick={() => setCover("")} />
              </>
            ) : (
              <UploadTile label="Add main photo" busy={uploading === "cover"} onFiles={(f) => upload(f, "cover")} />
            )}
          </div>
          {photos.map((p, i) => (
            <div key={p} className="relative aspect-square overflow-hidden rounded-2xl ring-1 ring-plum-900/10">
              <Image src={p} alt={`Photo ${i + 1}`} fill sizes="25vw" className="object-cover" />
              <RemoveButton label={`Remove photo ${i + 1}`} onClick={() => setPhotos((list) => list.filter((x) => x !== p))} />
            </div>
          ))}
          {photos.length < maxPhotos && (
            <div className="relative aspect-square overflow-hidden rounded-2xl bg-cream-100 ring-1 ring-plum-900/10">
              <UploadTile label="Add photos" multiple busy={uploading === "photos"} onFiles={(f) => upload(f, "photos")} />
            </div>
          )}
        </div>
        {uploadError && <p role="alert" className="mt-3 text-sm text-red-800">{uploadError}</p>}
      </Card>

      <Card title="Your plan" note="How visible you want to be. Your listing goes live once we confirm your payment.">
        <fieldset>
          <legend className="sr-only">Choose a plan</legend>
          <div className="grid gap-3 sm:grid-cols-3">
            {planIds.map((id) => {
              const p = vendorPlans[id];
              return (
                <label key={id} className="flex min-h-11 cursor-pointer flex-col rounded-2xl bg-cream-50 p-4 ring-1 ring-plum-900/10 transition hover:ring-plum-900/30 has-[:checked]:bg-plum-900 has-[:checked]:text-cream-50 has-[:checked]:ring-plum-900 has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-gold-500">
                  <input type="radio" name="requested_plan" value={id} checked={plan === id} onChange={() => setPlan(id)} className="sr-only" />
                  <span className="font-display text-xl font-semibold">{p.name}</span>
                  <span className="mt-1 text-lg font-semibold">{formatNaira(prices[id])}</span>
                  <span className="mt-1 text-xs opacity-75">Up to {p.photos} photos</span>
                  {approvedPlan === id && <span className="mt-2 text-xs font-medium text-gold-600">Your current plan</span>}
                </label>
              );
            })}
          </div>
        </fieldset>
      </Card>

      <div className="flex flex-wrap items-center gap-4">
        <button type="submit" className="btn-gold" disabled={pending || !!uploading}>
          {pending && <Loader2 className="h-4 w-4 animate-spin" />}
          {isNew ? "Register my business" : "Save changes"}
        </button>
        <p ref={status} tabIndex={-1} aria-live="polite" className="text-sm outline-none">
          {state.status === "saved" && (
            <span className="inline-flex items-center gap-1.5 text-plum-900">
              <CheckCircle2 className="h-4 w-4 text-gold-600" /> {state.created ? "Registered. See the next step above." : "Saved"}
            </span>
          )}
          {state.status === "error" && <span className="text-red-800">{state.message}</span>}
        </p>
      </div>
    </form>
  );
}

function Card({ title, note, children }: { title: string; note?: string; children: React.ReactNode }) {
  return (
    <section className="rounded-[1.75rem] bg-white p-6 shadow-sm ring-1 ring-plum-900/5 sm:p-8">
      <h2 className="heading-display text-2xl text-plum-900">{title}</h2>
      {note && <p className="mt-1 text-sm text-ink/70">{note}</p>}
      <div className="mt-5">{children}</div>
    </section>
  );
}

function Field({ label, className = "", children }: { label: string; className?: string; children: React.ReactNode }) {
  return (
    <label className={`block ${className}`}>
      <span className="label">{label}</span>
      {children}
    </label>
  );
}

function UploadTile({ label, busy, multiple, onFiles }: { label: string; busy: boolean; multiple?: boolean; onFiles: (f: FileList | null) => void }) {
  return (
    <label className="absolute inset-0 grid cursor-pointer place-items-center text-center text-sm text-plum-900 transition hover:bg-cream-200 focus-within:ring-3 focus-within:ring-gold-300">
      <input type="file" accept="image/jpeg,image/png,image/webp" multiple={multiple} disabled={busy} onChange={(e) => { onFiles(e.target.files); e.target.value = ""; }} className="sr-only" />
      <span className="flex flex-col items-center gap-2 px-2">
        {busy ? <Loader2 className="h-6 w-6 animate-spin" /> : <ImagePlus className="h-6 w-6" />}
        {label}
      </span>
    </label>
  );
}

function RemoveButton({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} aria-label={label} className="absolute top-1.5 right-1.5 grid h-9 w-9 place-items-center rounded-full bg-plum-950/70 text-cream-50 hover:bg-plum-950">
      <X className="h-4 w-4" />
    </button>
  );
}
