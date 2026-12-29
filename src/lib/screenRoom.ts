import { useSyncExternalStore } from "react";
import { listen } from "@tauri-apps/api/event";

/** Frozen name: `window/screens.rs` emits it. */
const SCREENS_EVENT = "canto://screens";

/** What the shell measured, sent only on Linux: WebKitGTK keeps answering with the screen its process was born on. */
let told: [number, number] | null = null;

/** The work area in CSS px; 0 when the webview can't tell. */
function read() {
  if (typeof window === "undefined") return "0x0";
  const [width, height] = told ?? [window.screen?.availWidth || 0, window.screen?.availHeight || 0];
  return `${width}x${height}`;
}

/** The page has no event for another resolution, and a window that hugs its content may keep its size through one. */
function subscribe(run: () => void) {
  const stop = listen<[number, number] | null>(SCREENS_EVENT, (e) => {
    told = e.payload;
    run();
  }).catch(() => () => {});
  window.addEventListener("resize", run);
  return () => {
    void stop.then((off) => off());
    window.removeEventListener("resize", run);
  };
}

export type ScreenRoom = { width: number; height: number };

/** How much of the screen a small window can grow into, so what it lists scrolls instead of ending off screen. */
export function useScreenRoom(): ScreenRoom {
  const [width, height] = useSyncExternalStore(subscribe, read, () => "0x0").split("x").map(Number);
  return { width, height };
}

/** `used` px off the screen, in the px of a page zoomed to `scale` %; undefined when the screen is unknown. */
export function maxSize(room: number, used: number, scale = 100): number | undefined {
  return room > 0 ? Math.max(120, Math.floor((room * 100) / scale - used)) : undefined;
}
