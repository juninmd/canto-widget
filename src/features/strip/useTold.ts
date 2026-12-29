import { useCallback, useState } from "react";
import { DISMISSED, remember, type Told } from "../canary/tips";

const KEY = "canto.helper.told";

function read(): Told {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(KEY) ?? "{}");
    return saved && typeof saved === "object" ? Object.fromEntries(Object.entries(saved).filter(([, v]) => typeof v === "number")) : {};
  } catch {
    return {};
  }
}

const isTip = (key: string) => /^(rain|pause|party|wave|letter):/.test(key);

/**
 * When each line was first said. The tips' keys carry only a time and survive a restart, so nothing is said twice in a
 * day; the CI's carry names of repositories, so they stay in memory, and go with their news.
 */
export function useTold() {
  const [told, setTold] = useState(read);
  const [spoken, setSpoken] = useState<Told>({});
  const tell = useCallback((key: string | null, present: string, at = Date.now()) => {
    const alive = new Set(present.split("|"));
    setSpoken((s) => {
      const entries = Object.entries(s);
      const kept = entries.filter(([k]) => alive.has(k));
      const adding = key && !isTip(key) && (s[key] === undefined || !alive.has(key));
      if (kept.length === entries.length && !adding) return s;
      const next = Object.fromEntries(kept);
      if (adding && key) next[key] = at;
      return next;
    });
    if (!key || !isTip(key)) return;
    setTold((s) => {
      if (at !== DISMISSED && s[key] !== undefined) return s;
      const next = remember(s, key, at, Date.now());
      try {
        localStorage.setItem(KEY, JSON.stringify(next));
      } catch {
        /* a full storage only means it may be said again after a restart */
      }
      return next;
    });
  }, []);
  return { told, spoken, tell };
}
