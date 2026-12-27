import { useEffect, useState } from "react";
import { listen } from "@tauri-apps/api/event";
import { api, type StripConfig, type StripSnapshot } from "../../lib/api";
import { useWindowVisible } from "../../lib/useWindowVisible";

/** The saved options and the latest numbers. */
export function useStripData(): { cfg: StripConfig | null; snap: StripSnapshot | null } {
  const [cfg, setCfg] = useState<StripConfig | null>(null);
  const [snap, setSnap] = useState<StripSnapshot | null>(null);
  const shown = useWindowVisible();
  const pollMs = Math.max(1, Math.min(30, cfg?.refresh ?? 2)) * 1000;
  const mode = cfg?.mode;

  // The config changes only by a save, which the app announces to every window; the first read covers startup.
  useEffect(() => {
    let alive = true;
    let heard = false;
    void api.stripConfigGet().then(
      (c) => alive && !heard && setCfg(c),
      () => {},
    );
    const off = listen<StripConfig>("strip-config", (e) => {
      heard = true;
      if (e.payload) setCfg(e.payload);
    });
    return () => {
      alive = false;
      void off.then((fn) => fn(), () => {});
    };
  }, []);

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
