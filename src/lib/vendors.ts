export const vendorCategories = [
  "Cakes & baking",
  "Event planner",
  "MC",
  "DJ",
  "Surprise planner",
  "Decor",
  "Photography & video",
  "Catering",
  "Other",
] as const;
export type VendorCategory = (typeof vendorCategories)[number];

export const planIds = ["starter", "featured", "premium"] as const;
export type PlanId = (typeof planIds)[number];

/** Vendor listing plans, in naira. Visibility grows with the plan. */
export const vendorPlans: Record<PlanId, { name: string; price: number; photos: number; rank: number; perks: string[] }> = {
  starter: {
    name: "Starter",
    price: 30000,
    photos: 3,
    rank: 1,
    perks: ["Your own vendor page", "Listed in the vendor directory", "Enquiries from hosts, plus WhatsApp and call buttons", "Up to 3 photos"],
  },
  featured: {
    name: "Featured",
    price: 60000,
    photos: 6,
    rank: 2,
    perks: [
      "Everything in Starter",
      "Shown above Starter vendors in the directory",
      "Featured badge on your listing",
      "Suggested to hosts on their event dashboard",
      "Up to 6 photos",
    ],
  },
  premium: {
    name: "Premium",
    price: 100000,
    photos: 12,
    rank: 3,
    perks: [
      "Everything in Featured",
      "Top of the directory in your category",
      "Premium badge on your listing",
      "Shown on the YIN homepage",
      "Suggested first to hosts on their event dashboard",
      "Up to 12 photos",
    ],
  },
};

export const isPlan = (v: unknown): v is PlanId => typeof v === "string" && (planIds as readonly string[]).includes(v);

export type VendorService = { name: string; price: string };
export type Vendor = {
  id: string;
  slug: string;
  business_name: string;
  category: VendorCategory;
  city: string;
  about: string | null;
  services: VendorService[];
  starting_price: number | null;
  phone: string;
  whatsapp: string | null;
  instagram: string | null;
  cover_url: string | null;
  photos: string[];
  plan: PlanId | null;
  requested_plan: PlanId;
  status: "pending" | "approved" | "rejected" | "paused";
  admin_note: string | null;
};

export const vendorColumns =
  "id, slug, business_name, category, city, about, services, starting_price, phone, whatsapp, instagram, cover_url, photos, plan, requested_plan, status, admin_note";

/** Photos shown publicly, capped by the plan YIN confirmed. */
export const visiblePhotos = (v: Pick<Vendor, "photos" | "plan">) => v.photos.slice(0, vendorPlans[v.plan ?? "starter"].photos);

/** Directory order: Premium, then Featured, then Starter; newest first within each. */
export const byVisibility = <T extends Pick<Vendor, "plan">>(list: T[]) =>
  [...list].sort((a, b) => vendorPlans[b.plan ?? "starter"].rank - vendorPlans[a.plan ?? "starter"].rank);

export const waLink = (raw: string | null) => {
  if (!raw) return null;
  const d = raw.replace(/\D/g, "");
  const intl = d.startsWith("0") && d.length === 11 ? `234${d.slice(1)}` : d;
  return intl.length >= 10 ? `https://wa.me/${intl}` : null;
};
