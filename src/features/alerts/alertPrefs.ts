import { useEffect, useState } from "react";
import { emit, listen } from "@tauri-apps/api/event";

const KEY = "canto.alerts.display";
const CHANGED = "canto://alert-display";

export type AlertMode = "card" | "stack";
export type AlertLayout = "h" | "v";
/** Seconds an alert stays up before it closes itself; the settings offer exactly these. */
export const AUTO_CLOSE_CHOICES = [5, 10, 15, 30, 60, 300] as const;
export type AlertDisplay = { mode: AlertMode; layout: AlertLayout; autoClose: boolean; seconds: number };

export const DEFAULT_DISPLAY: AlertDisplay = { mode: "card", layout: "h", autoClose: false, seconds: 15 };

/** Anything unknown in storage falls back to the default, so an older or hand-edited value never breaks the pop-up. */
export function parseDisplay(raw: string | null): AlertDisplay {
  try {
    const v = JSON.parse(raw ?? "{}") as Partial<AlertDisplay>;
    return {
      mode: v.mode === "stack" ? "stack" : "card",
      layout: v.layout === "v" ? "v" : "h",
      autoClose: v.autoClose === true,
      seconds: (AUTO_CLOSE_CHOICES as readonly number[]).includes(v.seconds as number) ? (v.seconds as number) : DEFAULT_DISPLAY.seconds,
    };
  } catch {
    return DEFAULT_DISPLAY;
  }
}

export function loadDisplay(): AlertDisplay {
  try {
    return parseDisplay(localStorage.getItem(KEY));
  } catch {
    return DEFAULT_DISPLAY;
  }
}

export function saveDisplay(next: AlertDisplay) {
  try {
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    /* the choice lasts until the window reloads */
  }
  window.dispatchEvent(new Event(CHANGED));
  // The `storage` event is not dependable across WKWebView windows on macOS; this reaches the pop-up too.
  try {
    if (typeof emit === "function") void emit(CHANGED, next).catch(() => {});
  } catch {
    /* no Tauri here (a browser preview or a unit test) */
  }
}

/** The pop-up is its own window: the `storage` event carries a change made in Settings across to it. */
export function useAlertDisplay(): AlertDisplay {
  const [display, setDisplay] = useState(loadDisplay);
  useEffect(() => {
    const apply = (next: AlertDisplay) =>
      setDisplay((prev) => (JSON.stringify(prev) === JSON.stringify(next) ? prev : next));
    const sync = () => setDisplay((prev) => {
      const next = loadDisplay();
      return JSON.stringify(prev) === JSON.stringify(next) ? prev : next;
    });
    window.addEventListener("storage", sync);
    window.addEventListener(CHANGED, sync);
    let stop: (() => void) | undefined;
    let gone = false;
    try {
      if (typeof listen === "function") {
        void listen<AlertDisplay>(CHANGED, (e) => {
          if (e.payload) apply(e.payload);
          else sync();
        }).then((off) => (gone ? off() : (stop = off)), () => {});
      }
    } catch {
      /* no Tauri here (a browser preview or a unit test) */
    }
    return () => {
      gone = true;
      stop?.();
      window.removeEventListener("storage", sync);
      window.removeEventListener(CHANGED, sync);
    };
  }, []);
  return display;
}

export const secondsLabel = (s: number) => (s >= 60 ? `${s / 60}min` : `${s}s`);
