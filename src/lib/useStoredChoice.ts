import { useCallback, useState } from "react";

/** One string choice kept in localStorage; storage can be blocked and unknown values fall back. */
export function useStoredChoice<T extends string>(
  key: string,
  options: readonly T[],
  fallback: T = options[0],
  seed?: T,
): [T, (next: T) => void] {
  const [value, setValue] = useState<T>(() => {
    if (seed !== undefined) return seed;
    try {
      const raw = localStorage.getItem(key);
      if (raw !== null && (options as readonly string[]).includes(raw)) return raw as T;
    } catch {
      // Blocked storage: the fallback holds for now and the choice still applies.
    }
    return fallback;
  });
  const set = useCallback(
    (next: T) => {
      setValue(next);
      try {
        localStorage.setItem(key, next);
      } catch {
        // Blocked or full storage: the choice lasts until the window closes.
      }
    },
    [key],
  );
  return [value, set];
}
