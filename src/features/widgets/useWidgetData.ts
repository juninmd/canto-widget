import { useEffect, useState } from "react";
import { listen } from "@tauri-apps/api/event";
import { getCurrentWindow } from "@tauri-apps/api/window";
import { api, type TrafficView, type Widget, type WidgetsConfig, type WidgetsFeed } from "../../lib/api";
import { keepIfSame } from "../../lib/sameData";
import { useWindowVisible } from "../../lib/useWindowVisible";

const POLL_MS = 2000;
/** Rust keeps the reading for five minutes. */
const TRAFFIC_MS = 5 * 60_000;

export const inUse = (cfg: WidgetsConfig | null) => cfg?.arrangements.find((a) => a.id === cfg.current) ?? null;

/** This window's own widget as saved, and the reading all of them share. */
export function useWidgetData(id: string): { widget: Widget | null; feed: WidgetsFeed | null; traffic: TrafficView | null } {
  const [cfg, setCfg] = useState<WidgetsConfig | null>(null);
  const [feed, setFeed] = useState<WidgetsFeed | null>(null);
  const [traffic, setTraffic] = useState<TrafficView | null>(null);
  const shown = useWindowVisible();
  const widget = inUse(cfg)?.widgets.find((w) => w.id === id) ?? null;
  const items = widget?.items.join() ?? "";

  useEffect(() => {
    let alive = true;
    let heard = false;
    void api.widgetsGet().then((v) => alive && !heard && setCfg(v.config), () => {});
    const off = listen<WidgetsConfig>("widgets-config", (e) => {
      heard = true;
      if (e.payload) setCfg((prev) => keepIfSame(prev, e.payload));
    });
    return () => {
      alive = false;
      void off.then((f) => f(), () => {});
    };
  }, []);

  // Hidden means no polling: nobody is looking.
  useEffect(() => {
    if (!shown) {
      // The vault may lock before it is back on screen: it starts from a new reading, not from the old titles.
      setFeed(null);
      return;
    }
    let alive = true;
    const load = () => void api.widgetsFeed().then((f) => alive && setFeed((prev) => keepIfSame(prev, f)), () => {});
    load();
    const timer = setInterval(load, POLL_MS);
    const news = listen("widgets-news", load, { target: getCurrentWindow().label });
    return () => {
      alive = false;
      clearInterval(timer);
      void news.then((f) => f(), () => {});
    };
    // New items read other things, so it asks again at once.
  }, [shown, items]);

  const drives = shown && feed?.locked === false && items.split(",").includes("traffic");
  useEffect(() => {
    if (!drives) return;
    let alive = true;
    const load = () => void api.trafficGet(false).then((v) => alive && setTraffic(v), () => {});
    load();
    const timer = setInterval(load, TRAFFIC_MS);
    return () => {
      alive = false;
      clearInterval(timer);
    };
  }, [drives]);

  return { widget, feed, traffic };
}
