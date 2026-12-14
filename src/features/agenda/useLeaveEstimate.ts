import { useEffect, useState } from "react";
import { api, type AgendaItem, type LeaveEstimate } from "../../lib/api";

const REFRESH_MS = 5 * 60_000;

/** When to leave for the next meeting, if it has an address and the Mapa is set up to say; null otherwise, and on any error. */
export function useLeaveEstimate(item: AgendaItem | null, active: boolean): LeaveEstimate | null {
  const [estimate, setEstimate] = useState<LeaveEstimate | null>(null);
  const location = item?.location ?? "";
  const start = item && !item.all_day ? new Date(item.start).getTime() : NaN;
  useEffect(() => {
    setEstimate(null);
    if (!active || !location.trim() || !Number.isFinite(start)) return;
    let alive = true;
    const read = () =>
      api
        .leaveEstimate(location, start)
        .then((e) => alive && setEstimate(e))
        .catch(() => alive && setEstimate(null));
    void read();
    const id = setInterval(() => void read(), REFRESH_MS);
    return () => {
      alive = false;
      clearInterval(id);
    };
  }, [active, location, start]);
  return estimate;
}
