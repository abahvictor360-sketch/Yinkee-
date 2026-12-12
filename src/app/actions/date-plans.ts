"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getServerSupabase } from "@/lib/supabase/server";
import { requireProfile } from "@/lib/auth";
import { dateCategories, isMulti, isToken, type DateCategory } from "@/lib/date-plan";

const str = (v: FormDataEntryValue | null, max = 200) => (typeof v === "string" ? v.trim().slice(0, max) : "");

export type PlanOptionRow = { category: DateCategory; label: string; detail: string };
export type PlanValues = { title: string; partner: string; message: string; date: string; options: PlanOptionRow[] };
export type CreatePlanState = { status: "idle" } | { status: "error"; message: string; values: PlanValues; attempt: number };

export async function createDatePlan(prev: CreatePlanState, formData: FormData): Promise<CreatePlanState> {
  const attempt = (prev.status === "error" ? prev.attempt : 0) + 1;
  const options: PlanOptionRow[] = [];
  for (const category of dateCategories) {
    const labels = formData.getAll(`opt-${category}`);
    const details = formData.getAll(`det-${category}`);
    labels.forEach((l, i) => {
      const label = str(l, 120);
      const detail = str(details[i] ?? null, 300);
      if (label) options.push({ category, label, detail });
    });
  }
  const values: PlanValues = {
    title: str(formData.get("title"), 120),
    partner: str(formData.get("partner"), 80),
    message: str(formData.get("message"), 1000),
    date: str(formData.get("date"), 10),
    options,
  };
  const fail = (message: string): CreatePlanState => ({ status: "error", message, values, attempt });

  const profile = await requireProfile("/dashboard/dates/new");
  const supabase = await getServerSupabase();
  if (!supabase) return fail("The database is not connected yet.");

  if (values.title.length < 2) return fail("Give your date a name.");
  if (values.date && !/^\d{4}-\d{2}-\d{2}$/.test(values.date)) return fail("Choose a valid date.");
  if (options.length === 0) return fail("Add at least one option for your partner to choose from.");
  for (const c of dateCategories) {
    if (options.filter((o) => o.category === c).length > 8) return fail(`Keep it to 8 options or fewer for ${c}.`);
  }

  const { data: plan, error } = await supabase
    .from("date_plans")
    .insert({
      owner_id: profile.id,
      title: values.title,
      partner_name: values.partner || null,
      message: values.message || null,
      proposed_date: values.date || null,
    })
    .select("id")
    .single();
  if (error || !plan) return fail("We couldn’t save your date plan. Please try again.");

  const positions: Partial<Record<DateCategory, number>> = {};
  const { error: optErr } = await supabase.from("date_options").insert(
    options.map((o) => {
      const position = (positions[o.category] = (positions[o.category] ?? -1) + 1);
      return { plan_id: plan.id, category: o.category, label: o.label, detail: o.detail || null, position };
    }),
  );
  if (optErr) {
    await supabase.from("date_plans").delete().eq("id", plan.id);
    return fail("We couldn’t save your options. Please try again.");
  }

  revalidatePath("/dashboard/dates");
  redirect(`/dashboard/dates/${plan.id}?created=1`);
}

export async function deleteDatePlan(formData: FormData) {
  const id = str(formData.get("id"), 36);
  await requireProfile("/dashboard/dates");
  const supabase = await getServerSupabase();
  if (supabase && /^[0-9a-f-]{36}$/.test(id)) {
    // RLS only lets the owner delete.
    await supabase.from("date_plans").delete().eq("id", id);
  }
  revalidatePath("/dashboard/dates");
  redirect("/dashboard/dates");
}

export type ChoiceValues = { picks: string[]; name: string; note: string };
export type ChooseState =
  | { status: "idle" }
  | { status: "error"; message: string; values: ChoiceValues; attempt: number }
  | { status: "done"; name: string; signedIn: boolean };

export async function submitDateChoices(prev: ChooseState, formData: FormData): Promise<ChooseState> {
  const attempt = (prev.status === "error" ? prev.attempt : 0) + 1;
  const token = str(formData.get("token"), 40);
  const choices: Record<string, string[]> = {};
  for (const c of dateCategories) {
    const picked = formData.getAll(c).map((v) => str(v, 36)).filter((v) => /^[0-9a-f-]{36}$/.test(v));
    if (picked.length) choices[c] = isMulti(c) ? picked.slice(0, 8) : picked.slice(0, 1);
  }
  const values: ChoiceValues = {
    picks: Object.values(choices).flat(),
    name: str(formData.get("name"), 80),
    note: str(formData.get("note"), 1000),
  };
  const fail = (message: string): ChooseState => ({ status: "error", message, values, attempt });

  if (str(formData.get("website"), 100)) return fail("Something went wrong. Please try again.");
  if (!isToken(token)) return fail("This link isn’t valid.");
  if (values.picks.length === 0) return fail("Pick at least one option.");
  if (values.name.length < 2) return fail("Enter your name.");

  const supabase = await getServerSupabase();
  if (!supabase) return fail("The database is not connected yet.");
  const { data: auth } = await supabase.auth.getUser();
  const { error } = await supabase.rpc("submit_date_choices", {
    p_token: token,
    p_choices: choices,
    p_name: values.name,
    p_note: values.note,
  });
  if (error) {
    if (error.code === "42501") return fail("This is your own date plan. Send the link to your partner so they can choose.");
    if (error.code === "P0002") return fail("We couldn’t find this date plan.");
    return fail("We couldn’t send your choices. Please try again.");
  }
  revalidatePath(`/d/${token}`);
  revalidatePath("/dashboard/dates");
  return { status: "done", name: values.name, signedIn: Boolean(auth.user) };
}
