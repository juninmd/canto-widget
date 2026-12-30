import { useEffect, useRef } from "react";

type Args = { item?: string; day?: string; seq?: number; pick: (day: string) => void };

/** Selects the day of a task opened from global search, so the planner shows and can expand that row. */
export function usePlannerJump({ item, day, seq, pick }: Args) {
  const latest = useRef(pick);
  latest.current = pick;
  useEffect(() => {
    if (item && day) latest.current(day);
  }, [item, day, seq]);
}
