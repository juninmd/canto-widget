import { useEffect, useRef } from "react";
import { listen } from "@tauri-apps/api/event";

export const CALENDARS_EVENT = "canto://calendars";

/** An `.ics` calendar was read, added, hidden or removed: whoever shows the agenda asks again. */
export function useCalendarsChanged(reload: () => void, active: boolean) {
  const latest = useRef(reload);
  latest.current = reload;
  useEffect(() => {
    if (!active) return;
    const off = listen(CALENDARS_EVENT, () => latest.current());
    return () => void off.then((fn) => fn(), () => {});
  }, [active]);
}
