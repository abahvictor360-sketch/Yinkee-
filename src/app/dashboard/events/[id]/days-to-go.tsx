"use client";

import { useDaysUntil } from "@/lib/client/use-now";

/** "N days to go", as in the prototype, worked out in the browser. */
export function DaysToGo({ date }: { date: string }) {
  const d = useDaysUntil(new Date(`${date}T00:00:00+01:00`).getTime());
  return <>{d === null ? "" : `${d} days to go`}</>;
}
