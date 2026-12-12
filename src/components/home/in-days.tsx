"use client";

import { useDaysUntil } from "@/lib/client/use-now";

/** "Today", "Tomorrow" or "In N days", worked out in the visitor's browser. */
export function InDays({ date }: { date: string }) {
  const d = useDaysUntil(new Date(date).getTime());
  if (d === null) return null;
  return <> · {d === 0 ? "Today" : d === 1 ? "Tomorrow" : `In ${d} days`}</>;
}
