"use client";

import { useEffect, useState } from "react";

/** "Today", "Tomorrow" or "In N days", worked out in the visitor's browser. */
export function InDays({ date }: { date: string }) {
  const [label, setLabel] = useState<string | null>(null);
  useEffect(() => {
    const d = Math.max(0, Math.ceil((new Date(date).getTime() - Date.now()) / 86400000));
    setLabel(d === 0 ? "Today" : d === 1 ? "Tomorrow" : `In ${d} days`);
  }, [date]);
  if (!label) return null;
  return <> · {label}</>;
}
