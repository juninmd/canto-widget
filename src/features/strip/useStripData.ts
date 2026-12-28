import { useEffect, useState } from "react";
import { listen } from "@tauri-apps/api/event";
import { api, type StripConfig, type StripSnapshot } from "../../lib/api";
import { useWindowVisible } from "../../lib/useWindowVisible";
import { useStripConfig } from "./useStripConfig";

/** The saved options and the latest numbers. */
export function useStripData(): { cfg: StripConfig | null; snap: StripSnapshot | null } {
  const cfg = useStripConfig() ?? null;
  const [snap, setSnap] = useState<StripSnapshot | null>(null);
  const shown = useWindowVisible();
  const pollMs = Math.max(1, Math.min(30, cfg?.refresh ?? 2)) * 1000;
  const mode = cfg?.mode;

  // Hidden (option off, full-screen app in front) means no polling: nobody is looking.
  useEffect(() => {
    if (!shown) return;
    let alive = true;
    const load = () =>
      void api.stripSnapshot().then(
        (s) => alive && setSnap(s),
        () => {},
      );
    load();
    const timer = setInterval(load, pollMs);
    const news = listen("strip-news", load);
    return () => {
      alive = false;
      void news.then((fn) => fn(), () => {});
      clearInterval(timer);
    };
    // A new mode reads other things, so it asks again at once.
  }, [shown, pollMs, mode]);

  return { cfg, snap };
}
