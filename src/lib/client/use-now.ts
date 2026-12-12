"use client";

import { useSyncExternalStore } from "react";

const noop = () => () => {};
const tick = (cb: () => void) => {
  const t = setInterval(cb, 1000);
  return () => clearInterval(t);
};

/**
 * The current time in the browser, or null while server rendering and hydrating,
 * so time-based text never mismatches. With `live`, updates every second.
 */
export function useNow(live = false): number | null {
  return useSyncExternalStore(
    live ? tick : noop,
    () => Math.floor(Date.now() / 1000) * 1000,
    () => null,
  );
}

/** Whole days from now until a timestamp, or null before hydration. */
export function useDaysUntil(target: number): number | null {
  const now = useNow();
  return now === null ? null : Math.max(0, Math.ceil((target - now) / 86400000));
}
