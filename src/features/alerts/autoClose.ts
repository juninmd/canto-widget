import { useEffect, useRef, useState } from "react";

/** How much of the time is left, 1 → 0; a card born "now" has all of it. */
export function fractionLeft(born: number, now: number, ms: number): number {
  if (ms <= 0) return 1;
  return Math.min(1, Math.max(0, 1 - (now - born) / ms));
}

const TICK = 200;

/**
 * Closes each card `seconds` after it appeared. `paused` (pointer or focus on the card) stops the clock for
 * everyone and gives back the time spent paused, so reading a long description never loses the card.
 */
export function useAutoClose(ids: string[], opts: { enabled: boolean; seconds: number; paused: boolean; onExpire: (ids: string[]) => void }) {
  const { enabled, seconds, paused, onExpire } = opts;
  const born = useRef(new Map<string, number>());
  const last = useRef(Date.now());
  const expire = useRef(onExpire);
  expire.current = onExpire;
  const key = ids.join("|");
  const [left, setLeft] = useState<Record<string, number>>({});

  useEffect(() => {
    const now = Date.now();
    ids.forEach((id) => born.current.has(id) || born.current.set(id, now));
    [...born.current.keys()].forEach((id) => ids.includes(id) || born.current.delete(id));
    if (!enabled) {
      setLeft({});
      return;
    }
    last.current = now;
    const ms = seconds * 1000;
    const timer = setInterval(() => {
      const t = Date.now();
      const spent = t - last.current;
      last.current = t;
      if (paused) {
        born.current.forEach((b, id) => born.current.set(id, b + spent));
        return;
      }
      const due = ids.filter((id) => fractionLeft(born.current.get(id) ?? t, t, ms) <= 0);
      if (due.length) expire.current(due);
      setLeft(Object.fromEntries(ids.map((id) => [id, fractionLeft(born.current.get(id) ?? t, t, ms)])));
    }, TICK);
    return () => clearInterval(timer);
    // `key` stands for the ids: a new array with the same ids must not restart the clock.
  }, [key, enabled, seconds, paused]);

  return left;
}

/** The thin bar along the card's bottom edge that drains as the time runs out. */
export const barStyle = (fraction: number | undefined) => ({ transform: `scaleX(${fraction ?? 1})`, transformOrigin: "left" as const });
