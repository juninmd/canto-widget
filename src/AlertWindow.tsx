import { useEffect, useRef, useState } from "react";
import { emit, listen } from "@tauri-apps/api/event";
import { api, type AgendaItem } from "./lib/api";
import Alert from "./features/alerts/Alert";
import { OPEN_TAB_EVENT, TASKS_CHANGED_EVENT } from "./features/alerts/alertEvents";

/** The pop-up's own window: it rings over a minimized or locked widget and never touches the vault window. */
export default function AlertWindow() {
  const [alerts, setAlerts] = useState<AgendaItem[]>([]);
  const issued = useRef(0);
  const shown = useRef(0);
  // Reads answer out of order: an answer lands only if no newer-issued read has already landed.
  const land = (mine: number, list: AgendaItem[]) => {
    if (mine < shown.current) return;
    shown.current = mine;
    setAlerts(list);
  };

  useEffect(() => {
    // Two rings close together: only the newest read may land, and a failed one keeps what is on screen.
    const load = () => {
      const mine = ++issued.current;
      void api.alertPayload().then((list) => land(mine, list), () => {});
    };
    load();
    const stop = listen("canto://alert", load);
    return () => {
      void stop.then((f) => f());
    };
  }, []);

  // An empty overlay is still a transparent window on top of the corner: it must not stay up eating clicks.
  useEffect(() => {
    if (alerts.length > 0) return;
    // The settle answer is a read too: a ring that landed while it was in flight must win.
    const mine = ++issued.current;
    void api.alertSettle().then((left) => {
      if (left?.length) land(mine, left);
    }, () => {});
  }, [alerts.length]);

  return (
    <div className="relative h-screen">
      <Alert
        events={alerts}
        onDismiss={(id) => setAlerts((list) => list.filter((e) => e.id !== id))}
        onCompleted={() => void emit(TASKS_CHANGED_EVENT)}
        onOpenModels={() => {
          void emit(OPEN_TAB_EVENT, "models");
          void api.mainShow();
        }}
        onOpenNotes={() => {
          void emit(OPEN_TAB_EVENT, "notes");
          void api.mainShow();
        }}
      />
    </div>
  );
}
