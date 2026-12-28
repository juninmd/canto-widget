import { useEffect, useState } from "react";
import { listen } from "@tauri-apps/api/event";
import { api, type StripConfig } from "../../lib/api";

/** The pill's saved options; `undefined` until the app answers, `null` when it can't. */
export function useStripConfig(): StripConfig | null | undefined {
  const [cfg, setCfg] = useState<StripConfig | null>();
  // The config changes only by a save, which the app announces to every window; the first read covers startup.
  useEffect(() => {
    let alive = true;
    let heard = false;
    const read = (c: StripConfig | null) => alive && !heard && setCfg(c);
    void api.stripConfigGet().then((c) => read(c ?? null), () => read(null));
    // Inside a promise: without Tauri (a browser preview) `listen` may throw at once.
    const off = Promise.resolve().then(() =>
      listen<StripConfig>("strip-config", (e) => {
        heard = true;
        if (alive && e.payload) setCfg(e.payload);
      }),
    );
    return () => {
      alive = false;
      void off.then((fn) => fn(), () => {});
    };
  }, []);
  return cfg;
}

/** Same rule as `takes_alerts` in Rust: with the pill off the alerts ring in the corner. */
export const takesAlerts = (cfg: StripConfig | null | undefined) => !!cfg?.enabled && !!cfg.alerts;
