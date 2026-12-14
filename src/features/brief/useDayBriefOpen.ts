import { useEffect, useRef } from "react";
import { listen } from "@tauri-apps/api/event";
import { DAY_BRIEF_EVENT, DAY_BRIEF_LOCAL } from "./briefEvents";

/** Calls `onOpen` when Rust rings the summary at the chosen hour or Ajustes asks for it. Only an unlocked vault gets it. */
export function useDayBriefEvents(unlocked: boolean, onOpen: () => void) {
  const open = useRef(onOpen);
  open.current = onOpen;
  useEffect(() => {
    if (!unlocked) return;
    const show = () => open.current();
    const stop = listen(DAY_BRIEF_EVENT, show);
    window.addEventListener(DAY_BRIEF_LOCAL, show);
    return () => {
      window.removeEventListener(DAY_BRIEF_LOCAL, show);
      void stop.then((f) => f());
    };
  }, [unlocked]);
}
