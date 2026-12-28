import { useEffect, useRef, useState } from "react";
import type { AlertCardData } from "./alertGroups";
import { after } from "./dueTimers";

/** How long a new alert says what it is before it shrinks to an icon or a number. */
export const FRESH_MS = 4000;

/** Cards that got something new in the last seconds; `onArrive` hears each batch once. */
export function useArrivals(cards: AlertCardData[], onArrive: (cards: AlertCardData[]) => void): ReadonlySet<string> {
  const [fresh, setFresh] = useState<ReadonlySet<string>>(new Set());
  const seen = useRef(new Set<string>());
  const timers = useRef(new Map<string, () => void>());
  const tell = useRef(onArrive);
  tell.current = onArrive;

  useEffect(() => {
    const arrived = cards.filter((c) => c.events.some((e) => !seen.current.has(e.id)));
    // Rebuilt, not grown: an alert that left and rings again is new.
    seen.current = new Set(cards.flatMap((c) => c.events.map((e) => e.id)));
    if (arrived.length === 0) return;
    setFresh((now) => new Set([...now, ...arrived.map((c) => c.id)]));
    for (const { id } of arrived) {
      timers.current.get(id)?.();
      timers.current.set(id, after(FRESH_MS, () => setFresh((now) => new Set([...now].filter((other) => other !== id)))));
    }
    tell.current(arrived);
  }, [cards]);
  useEffect(() => () => timers.current.forEach((cancel) => cancel()), []);

  return fresh;
}
