import { useCallback, useEffect, useRef, useState } from "react";
import { listen } from "@tauri-apps/api/event";
import { api, type AgendaItem } from "../../lib/api";

/** What Rust holds for the window that draws the alerts; `settles` is for the pop-up, which hides when it runs out. */
export function useAlertFeed({ active = true, settles = false } = {}) {
  const [alerts, setAlerts] = useState<AgendaItem[]>([]);
  const issued = useRef(0);
  const shown = useRef(0);
  // Reads answer out of order: an answer lands only if no newer-issued read has already landed.
  const land = useCallback((mine: number, list: AgendaItem[]) => {
    if (mine < shown.current) return;
    shown.current = mine;
    setAlerts(list);
  }, []);

  useEffect(() => {
    if (!active) return setAlerts([]);
    // Two rings close together: only the newest read may land, and a failed one keeps what is on screen.
    const load = () => {
      const mine = ++issued.current;
      void api.alertPayload().then((list) => land(mine, list ?? []), () => {});
    };
    load();
    const stop = listen("canto://alert", load);
    return () => {
      // An answer still on its way belongs to a list nobody draws anymore.
      shown.current = ++issued.current;
      void stop.then((f) => f());
    };
  }, [active, land]);

  // An empty overlay is still a transparent window on top of the corner: it must not stay up eating clicks.
  useEffect(() => {
    if (!settles || alerts.length > 0) return;
    // The settle answer is a read too: a ring that landed while it was in flight must win.
    const mine = ++issued.current;
    void api.alertSettle().then((left) => {
      if (left?.length) land(mine, left);
    }, () => {});
  }, [settles, alerts.length, land]);

  const drop = useCallback((id: string) => setAlerts((list) => list.filter((e) => e.id !== id)), []);
  return { alerts, drop };
}
