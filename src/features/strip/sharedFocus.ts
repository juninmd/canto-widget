import { useEffect, useState } from "react";
import { listen } from "@tauri-apps/api/event";
import { focusStore } from "../tasks/focus";
import { announce, useAnnounced } from "../../lib/crossWindow";
import { useWindowVisible } from "../../lib/useWindowVisible";

/** The running task, as the pill needs it. The timer lives in the widget's window; only events carry it, never the disk. */
export type SharedFocus = { title: string; estimateMin: number | null; savedSecs: number; flushedAt: number };

const FOCUS_EVENT = "canto://focus-running";

/** The pill asks the widget, which owns the timer, to start on this task. */
export const FOCUS_START_EVENT = "canto://focus-start";
export type FocusAsk = Parameters<typeof focusStore.start>[0];

export const focusSecs = (f: SharedFocus, now: number) => f.savedSecs + Math.max(0, Math.floor((now - f.flushedAt) / 1000));

/** Widget side. */
export function shareFocus(): () => void {
  const { say, stop } = announce(FOCUS_EVENT, (): SharedFocus | null => {
    const r = focusStore.get();
    return r && { title: r.title, estimateMin: r.estimateMin, savedSecs: r.savedSecs, flushedAt: r.flushedAt };
  });
  const off = focusStore.subscribe(say);
  const asked = listen<FocusAsk>(FOCUS_START_EVENT, (e) => void focusStore.start(e.payload));
  return () => {
    off();
    void asked.then((f) => f(), () => {});
    stop();
  };
}

/** Pill side. */
export const useSharedFocus = () => useAnnounced<SharedFocus | null>(FOCUS_EVENT, null);

/** Re-renders each second while a clock is on screen. */
export function useSeconds(active: boolean): number {
  const [now, setNow] = useState(Date.now);
  const on = useWindowVisible() && active;
  useEffect(() => {
    if (!on) return;
    setNow(Date.now());
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, [on]);
  return on ? now : Date.now();
}
