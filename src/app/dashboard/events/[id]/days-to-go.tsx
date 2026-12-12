"use client";

import { useEffect, useState } from "react";

/** "N days to go", as in the prototype, worked out in the browser. */
export function DaysToGo({ date }: { date: string }) {
  const [d, setD] = useState<number | null>(null);
  useEffect(() => {
    setD(Math.max(0, Math.ceil((new Date(`${date}T00:00:00+01:00`).getTime() - Date.now()) / 86400000)));
  }, [date]);
  return <>{d === null ? "" : `${d} days to go`}</>;
}
