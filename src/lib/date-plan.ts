export const dateCategories = ["Country", "City", "Hotel", "Restaurant", "Places"] as const;
export type DateCategory = (typeof dateCategories)[number];

/** Places can take several picks; every other category takes one. */
export const isMulti = (c: DateCategory) => c === "Places";

export const categoryHint: Record<DateCategory, { title: string; ph: string; detailPh: string }> = {
  Country: { title: "Country", ph: "e.g. Ghana", detailPh: "Why here?" },
  City: { title: "City", ph: "e.g. Lagos", detailPh: "Area or neighbourhood" },
  Hotel: { title: "Hotel", ph: "e.g. a hotel name", detailPh: "Price, area or what you like about it" },
  Restaurant: { title: "Restaurant", ph: "e.g. a restaurant name", detailPh: "Cuisine or price" },
  Places: { title: "Places to visit", ph: "e.g. a beach, a gallery, a park", detailPh: "What we’d do there" },
};

export type DateOption = { id: string; category: DateCategory; label: string; detail: string | null };
export type DateChoices = Partial<Record<DateCategory, string[]>>;
export type DatePlanView = {
  title: string;
  partner_name: string | null;
  message: string | null;
  proposed_date: string | null;
  from_name: string;
  choices: DateChoices;
  partner_note: string | null;
  chosen_by: string | null;
  chosen_at: string | null;
  is_owner: boolean;
  options: DateOption[];
};

export const isToken = (t: string) => /^[0-9a-f]{32}$/.test(t);

export function groupOptions(options: DateOption[]) {
  return dateCategories
    .map((c) => ({ category: c, items: options.filter((o) => o.category === c) }))
    .filter((g) => g.items.length > 0);
}

export const pickCount = (choices: DateChoices) => Object.values(choices).reduce((n, ids) => n + (ids?.length ?? 0), 0);
