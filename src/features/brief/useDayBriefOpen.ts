import { useEffect } from "react";
import { listen } from "@tauri-apps/api/event";
import { DAY_BRIEF_EVENT, DAY_BRIEF_LOCAL } from "./briefEvents";

/** Opens the morning screen when Rust rings at the chosen hour or Ajustes asks for it. Only an unlocked vault gets it. */
export function useDayBriefEvents(unlocked: boolean, setOpen: (open: boolean) => void) {
  useEffect(() => {
    if (!unlocked) {
      setOpen(false);
      return;
    }
    const show = () => setOpen(true);
    const stop = listen(DAY_BRIEF_EVENT, show);
    window.addEventListener(DAY_BRIEF_LOCAL, show);
    return () => {
      window.removeEventListener(DAY_BRIEF_LOCAL, show);
      void stop.then((f) => f());
    };
  }, [unlocked, setOpen]);
}
