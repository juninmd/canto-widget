/** WKWebView reports "MacIntel" even on Apple Silicon; userAgent covers webviews that blank `platform`. */
export const IS_MAC = typeof navigator !== "undefined" && /Mac/i.test(navigator.platform || navigator.userAgent);

export const IS_WINDOWS = typeof navigator !== "undefined" && /Win/i.test(navigator.platform || navigator.userAgent);

/** The Android and iOS builds run this bundle in a phone's webview; `?mobile` forces it for browser previews and e2e. */
export function detectMobile(ua: string, touchPoints: number, search: string): boolean {
  // iPadOS Safari and WKWebView report a Mac user agent; only a Mac with a touch screen is an iPad.
  return /Android|iPhone|iPad|iPod/i.test(ua) || (/Macintosh/i.test(ua) && touchPoints > 1) || new URLSearchParams(search).has("mobile");
}

export const IS_MOBILE =
  typeof navigator !== "undefined" && detectMobile(navigator.userAgent, navigator.maxTouchPoints || 0, typeof location === "undefined" ? "" : location.search);

/** Primary modifier for in-app shortcuts: Cmd on macOS, Ctrl elsewhere. */
export const MOD_KEY = IS_MAC ? "⌘" : "Ctrl";

/** Mirrors `toggle_shortcut()` in global_shortcuts.rs: Ctrl+Cmd+C on macOS, Ctrl+Alt+C elsewhere (Win/Cmd/Super+F belong to the system). */
export const TOGGLE_KEYS = IS_MAC ? ["⌃", "⌘", "C"] : ["Ctrl", "Alt", "C"];
export const TOGGLE_LABEL = TOGGLE_KEYS.join("+");

/** Mirrors `capture_shortcut()` in global_shortcuts.rs: Ctrl+Cmd+N on macOS, Ctrl+Alt+N elsewhere. */
export const CAPTURE_KEYS = IS_MAC ? ["⌃", "⌘", "N"] : ["Ctrl", "Alt", "N"];

/** Mirrors `clips_shortcut()` in global_shortcuts.rs: Ctrl+Cmd+H on macOS, Ctrl+Alt+H elsewhere. */
export const CLIPS_KEYS = IS_MAC ? ["⌃", "⌘", "H"] : ["Ctrl", "Alt", "H"];
