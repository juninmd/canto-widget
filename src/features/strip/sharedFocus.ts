import { useEffect, useState } from "react";
import { emit, listen } from "@tauri-apps/api/event";
import { focusStore } from "../tasks/focus";
import { useWindowVisible } from "../../lib/useWindowVisible";

/** The running task, as the pill needs it. The timer lives in the widget's window; only events carry it, never the disk. */
export type SharedFocus = { title: string; estimateMin: number | null; savedSecs: number; flushedAt: number };

const FOCUS_EVENT = "canto://focus-running";
const ASK_EVENT = "canto://focus-ask";

export const focusSecs = (f: SharedFocus, now: number) => f.savedSecs + Math.max(0, Math.floor((now - f.flushedAt) / 1000));

/** Widget side: says so on every change, and again when the pill asks (it may open later). */
export function shareFocus(): () => void {
  const say = () => {
    const r = focusStore.get();
    const payload: SharedFocus | null = r && { title: r.title, estimateMin: r.estimateMin, savedSecs: r.savedSecs, flushedAt: r.flushedAt };
    void emit(FOCUS_EVENT, payload).catch(() => {});
  };
  const off = focusStore.subscribe(say);
  const asked = listen(ASK_EVENT, say);
  say();
  return () => {
    off();
    void asked.then((f) => f(), () => {});
  };
}

/** Pill side. */
export function useSharedFocus(): SharedFocus | null {
  const [focus, setFocus] = useState<SharedFocus | null>(null);
  useEffect(() => {
    const heard = listen<SharedFocus | null>(FOCUS_EVENT, (e) => setFocus(e.payload));
    void heard.then(() => emit(ASK_EVENT), () => {}).catch(() => {});
    return () => void heard.then((f) => f(), () => {});
  }, []);
  return focus;
}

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
