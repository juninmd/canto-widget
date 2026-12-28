import { useEffect, useRef, useState } from "react";
import { listen } from "@tauri-apps/api/event";
import { api, type Widget, type WidgetsConfig } from "../../lib/api";
import { replace } from "./widgetsModel";

/** The saved widgets with every edit shown at once; a refused save goes back to what is on disk. */
export function useWidgetsConfig(fail: (e: unknown) => void, clear: () => void) {
  const [cfg, setCfg] = useState<WidgetsConfig | null>(null);
  const [supported, setSupported] = useState(true);
  const [peek, setPeek] = useState(false);
  const [home, setHome] = useState<string | null>(null);
  const [monitors, setMonitors] = useState<string[]>([]);
  // Unconfirmed edits included: the next edit builds on them, not on the last render.
  const latest = useRef<WidgetsConfig | null>(null);
  const confirmed = useRef<WidgetsConfig | null>(null);
  const turn = useRef(0);
  const pending = useRef(0);
  /** Commands run side by side in Rust: without a line, a slider's older value could land last. */
  const line = useRef<Promise<unknown>>(Promise.resolve());
  const show = (c: WidgetsConfig) => {
    latest.current = c;
    setCfg(c);
  };

  useEffect(() => {
    void api.widgetsGet().then((v) => {
      if (!v) return;
      confirmed.current = v.config;
      show(v.config);
      setSupported(v.supported);
      setPeek(v.peek);
      setHome(v.home);
    }, fail);
    void api.stripMonitors().then((m) => setMonitors(m ?? []), () => {});
    // A drag, the pin or "Ocultar" on a widget save elsewhere; the list here follows.
    const off = listen<WidgetsConfig>("widgets-config", (e) => {
      if (!e.payload) return;
      confirmed.current = e.payload;
      // The echo of an older save must not undo the edit still on its way.
      if (pending.current === 0) show(e.payload);
    });
    return () => void off.then((f) => f(), () => {});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function send(next: WidgetsConfig, call: () => Promise<WidgetsConfig>) {
    clear();
    show(next);
    const mine = ++turn.current;
    pending.current++;
    try {
      const turnDone = line.current.then(call);
      line.current = turnDone.catch(() => {});
      confirmed.current = await turnDone;
    } catch (e) {
      fail(e);
    } finally {
      pending.current--;
    }
    // Only the newest save speaks: an older one must not undo a newer edit.
    if (mine === turn.current && confirmed.current) show(confirmed.current);
  }

  return {
    cfg, supported, peek, home, monitors,
    save: (edit: (c: WidgetsConfig) => WidgetsConfig) => {
      if (!latest.current) return;
      const next = edit(latest.current);
      void send(next, () => api.widgetsSet(next));
    },
    /** One widget alone, so a drag of another one at the same time is not lost. */
    saveWidget: (widget: Widget) => {
      if (latest.current) void send(replace(latest.current, widget), () => api.widgetSet(widget));
    },
    togglePeek: () => void api.widgetsPeek().then(setPeek, fail),
  };
}
