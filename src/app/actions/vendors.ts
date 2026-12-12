"use server";

import { revalidatePath } from "next/cache";
import { getServerSupabase } from "@/lib/supabase/server";
import { supabaseUrl } from "@/lib/supabase/env";
import { requireAdmin, requireProfile } from "@/lib/auth";
import { isValidSlug, slugify } from "@/lib/format";
import { isPlan, planIds, vendorCategories, vendorPlans, type PlanId, type VendorService } from "@/lib/vendors";

const str = (v: FormDataEntryValue | null, max = 200) => (typeof v === "string" ? v.trim().slice(0, max) : "");
const photoPrefix = `${supabaseUrl}/storage/v1/object/public/event-media/`;
const isOurPhoto = (u: string) => !!supabaseUrl && u.startsWith(photoPrefix) && u.length <= 500;
const phoneOk = (p: string) => /^[+\d][\d\s-]{6,}$/.test(p);

export type VendorValues = {
  business_name: string;
  slug: string;
  category: string;
  city: string;
  about: string;
  services: VendorService[];
  starting_price: string;
  phone: string;
  whatsapp: string;
  instagram: string;
  cover_url: string;
  photos: string[];
  requested_plan: PlanId;
};
export type VendorState =
  | { status: "idle" }
  | { status: "saved"; created: boolean; at: number }
  | { status: "error"; message: string; values: VendorValues; at: number };

export async function saveVendor(_prev: VendorState, formData: FormData): Promise<VendorState> {
  const at = Date.now();
  const names = formData.getAll("svc-name");
  const prices = formData.getAll("svc-price");
  const services = names
    .map((n, i) => ({ name: str(n, 80), price: str(prices[i] ?? null, 40) }))
    .filter((s) => s.name)
    .slice(0, 12);
  const plan = str(formData.get("requested_plan"), 10);
  const values: VendorValues = {
    business_name: str(formData.get("business_name"), 120),
    slug: str(formData.get("slug"), 60).toLowerCase(),
    category: str(formData.get("category"), 40),
    city: str(formData.get("city"), 80),
    about: str(formData.get("about"), 1500),
    services,
    starting_price: str(formData.get("starting_price"), 12).replace(/[^\d]/g, ""),
    phone: str(formData.get("phone"), 30),
    whatsapp: str(formData.get("whatsapp"), 30),
    instagram: str(formData.get("instagram"), 60).replace(/^@/, ""),
    cover_url: str(formData.get("cover_url"), 500),
    photos: formData.getAll("photos").map((p) => str(p, 500)).filter(Boolean),
    requested_plan: isPlan(plan) ? plan : "starter",
  };
  const fail = (message: string): VendorState => ({ status: "error", message, values, at });

  const profile = await requireProfile("/dashboard/vendor");
  const supabase = await getServerSupabase();
  if (!supabase) return fail("The database is not connected yet.");

  if (values.business_name.length < 2) return fail("Enter your business name.");
  if (!(vendorCategories as readonly string[]).includes(values.category)) return fail("Choose what you do.");
  if (values.city.length < 2) return fail("Enter the city you work in.");
  if (!phoneOk(values.phone)) return fail("Enter a valid phone number.");
  if (values.whatsapp && !phoneOk(values.whatsapp)) return fail("Enter a valid WhatsApp number.");
  if (values.instagram && !/^[A-Za-z0-9._]{1,60}$/.test(values.instagram)) return fail("Enter your Instagram handle, like yourbrand.");
  if (values.slug && !isValidSlug(values.slug)) return fail("Your link can use lowercase letters, numbers and hyphens, 3 to 60 characters.");
  if (values.cover_url && !isOurPhoto(values.cover_url)) return fail("Upload your main photo again.");
  if (values.photos.some((p) => !isOurPhoto(p))) return fail("Upload your photos again.");

  const { data: mine } = await supabase.from("vendors").select("id, slug, plan").eq("owner_id", profile.id).maybeSingle();
  const allowed = Math.max(vendorPlans[values.requested_plan].photos, vendorPlans[(mine?.plan as PlanId | null) ?? "starter"].photos);
  if (values.photos.length > allowed) return fail(`Your plan allows up to ${allowed} photos.`);

  // A unique link: the one chosen, else the business name, name-2, name-3…
  let slug = values.slug || mine?.slug || slugify(values.business_name).slice(0, 60);
  if (slug.length < 3) slug = `${slug}-vendor`;
  if (values.slug) {
    const { data: clash } = await supabase.from("vendors").select("id").eq("slug", slug).neq("owner_id", profile.id).maybeSingle();
    if (clash) return fail("That link is taken. Try another.");
  } else if (!mine) {
    const { data: taken } = await supabase.from("vendors").select("slug").like("slug", `${slug}%`);
    const used = new Set((taken ?? []).map((r) => r.slug as string));
    const base = slug;
    for (let i = 2; used.has(slug); i++) slug = `${base}-${i}`;
  }

  const row = {
    slug,
    business_name: values.business_name,
    category: values.category,
    city: values.city,
    about: values.about || null,
    services: values.services,
    starting_price: values.starting_price ? Math.min(100000000, parseInt(values.starting_price, 10)) : null,
    phone: values.phone,
    whatsapp: values.whatsapp || null,
    instagram: values.instagram || null,
    cover_url: values.cover_url || null,
    photos: values.photos,
    requested_plan: values.requested_plan,
    updated_at: new Date().toISOString(),
  };
  const { error } = mine
    ? await supabase.from("vendors").update(row).eq("id", mine.id)
    : await supabase.from("vendors").insert({ ...row, owner_id: profile.id });
  if (error) return fail(error.code === "23505" ? "That link is taken. Try another." : "We couldn’t save your vendor profile. Please try again.");

  revalidatePath("/vendors");
  revalidatePath(`/vendors/${slug}`);
  revalidatePath("/dashboard/vendor");
  return { status: "saved", created: !mine, at };
}

export type EnquiryValues = { name: string; phone: string; event_type: string; event_date: string; message: string };
export type EnquiryState =
  | { status: "idle" }
  | { status: "done"; name: string }
  | { status: "error"; message: string; values: EnquiryValues; attempt: number };

export async function sendEnquiry(prev: EnquiryState, formData: FormData): Promise<EnquiryState> {
  const attempt = (prev.status === "error" ? prev.attempt : 0) + 1;
  const slug = str(formData.get("slug"), 60);
  const values: EnquiryValues = {
    name: str(formData.get("name"), 120),
    phone: str(formData.get("phone"), 30),
    event_type: str(formData.get("event_type"), 40),
    event_date: str(formData.get("event_date"), 10),
    message: str(formData.get("message"), 1000),
  };
  const fail = (message: string): EnquiryState => ({ status: "error", message, values, attempt });

  if (str(formData.get("website"), 100)) return fail("Something went wrong. Please try again.");
  if (values.name.length < 2) return fail("Enter your name.");
  if (!phoneOk(values.phone)) return fail("Enter a valid phone number so they can reach you.");
  if (values.event_date && !/^\d{4}-\d{2}-\d{2}$/.test(values.event_date)) return fail("Choose a valid date.");
  if (values.message.length < 2) return fail("Tell them what you need.");

  const supabase = await getServerSupabase();
  if (!supabase) return fail("The database is not connected yet.");
  const { error } = await supabase.rpc("send_vendor_enquiry", {
    p_slug: slug,
    p_name: values.name,
    p_phone: values.phone,
    p_event_type: values.event_type || null,
    p_event_date: values.event_date || null,
    p_message: values.message,
  });
  if (error) return fail(error.code === "P0002" ? "This vendor isn’t taking enquiries right now." : "We couldn’t send your enquiry. Please try again.");
  return { status: "done", name: values.name };
}

export async function reviewVendor(formData: FormData) {
  await requireAdmin();
  const supabase = await getServerSupabase();
  const id = str(formData.get("id"), 36);
  const status = str(formData.get("status"), 10);
  const plan = str(formData.get("plan"), 10);
  if (!supabase || !/^[0-9a-f-]{36}$/.test(id) || !["pending", "approved", "rejected", "paused"].includes(status)) return;
  await supabase.rpc("review_vendor", {
    vid: id,
    new_status: status,
    new_plan: (planIds as readonly string[]).includes(plan) ? plan : null,
    note: str(formData.get("note"), 500),
  });
  revalidatePath("/admin");
  revalidatePath("/vendors");
}
