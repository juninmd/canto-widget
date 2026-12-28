import { useEffect, useRef } from "react";
import { flushDue } from "./dueTimers";

/** Frozen name: `window/cursor.rs` tells where the cursor is, since an inactive window on macOS gets no mouse events. */
const CURSOR_EVENT = "canto://cursor";

/** Calls `onPoint` with what the cursor is over (null outside the window); only macOS ever sends it. */
export function useCursor(onPoint: (el: Element | null) => void) {
  const latest = useRef(onPoint);
  latest.current = onPoint;
  useEffect(() => {
    let stop: (() => void) | undefined;
    let gone = false;
    // Without a target `listen` hears every window: the pill's cursor would open details in the pop-up.
    void Promise.all([import("@tauri-apps/api/event"), import("@tauri-apps/api/window")])
      .then(([{ listen }, { getCurrentWindow }]) =>
        listen<[number, number] | null>(
          CURSOR_EVENT,
          (e) => {
            latest.current(e.payload ? document.elementFromPoint(e.payload[0], e.payload[1]) : null);
            flushDue();
          },
          { target: getCurrentWindow().label },
        ),
      )
      .then((off) => (gone ? off() : (stop = off)))
      .catch(() => {});
    return () => {
      gone = true;
      stop?.();
    };
  }, []);
}
