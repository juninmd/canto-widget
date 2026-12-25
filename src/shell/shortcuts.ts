import { useEffect, useRef } from "react";
import { CAPTURE_KEYS, CLIPS_KEYS, IS_MAC, MOD_KEY, TOGGLE_KEYS } from "../lib/platform";
import { t } from "../i18n";
/** `index` is 1-based and counts only the visible tabs, so Alt+N matches what the bar shows. */
export type Action =
  | { type: "tab"; index: number }
  | { type: "lock" }
  | { type: "focus"; target: "search" | "new" }
  | { type: "help" }
  | { type: "fullscreen" }
  | { type: "privacy" }
  | { type: "globalSearch" }
  | { type: "palette" }
  | { type: "settings" };

/** Ctrl+K is already the global search; the palette takes the editor-style Ctrl+Shift+P instead. */
export const PALETTE_KEYS = [MOD_KEY, IS_MAC ? "⇧" : "Shift", "P"];

export const SETTINGS_KEYS = [MOD_KEY, ","];

export type Shortcut = { keys: string[]; description: string };

/** Grouped by intent; the tabs become a single line instead of one per tab. */
export const SHORTCUT_GROUPS: { title: string; items: Shortcut[] }[] = [
  {
    title: t("shortcuts.group.navigate"),
    items: [
      { keys: ["1–9"], description: t("shortcuts.tabs") },
      { keys: ["Alt", "1–9"], description: t("shortcuts.tabsTyping") },
      { keys: ["/"], description: t("shortcuts.search") },
      { keys: ["[", "]"], description: t("shortcuts.agendaDays") },
      { keys: ["H"], description: t("shortcuts.agendaToday") },
      { keys: ["J"], description: t("shortcuts.agendaJoin") },
      { keys: [MOD_KEY, "K"], description: t("shortcuts.globalSearch") },
      { keys: PALETTE_KEYS, description: t("shortcuts.palette") },
      { keys: SETTINGS_KEYS, description: t("shortcuts.settings") },
      { keys: ["Esc"], description: t("shortcuts.escape") },
      { keys: ["?"], description: t("shortcuts.help") },
    ],
  },
  {
    title: t("shortcuts.group.create"),
    items: [
      { keys: ["N"], description: t("shortcuts.new") },
      { keys: ["Alt", "L"], description: t("shortcuts.lock") },
      { keys: ["Alt", "P"], description: t("shortcuts.privacy") },
      { keys: ["F2"], description: t("shortcuts.rename") },
      { keys: ["Alt", "↑/↓"], description: t("shortcuts.moveTask") },
    ],
  },
  {
    title: t("shortcuts.group.global"),
    items: [
      { keys: TOGGLE_KEYS, description: t("shortcuts.toggle") },
      { keys: CAPTURE_KEYS, description: t("shortcuts.capture") },
      { keys: CLIPS_KEYS, description: t("shortcuts.clips") },
      { keys: ["F11"], description: t("shortcuts.fullscreen") },
    ],
  },
];

type Key = { key: string; code: string; altKey: boolean; ctrlKey: boolean; metaKey: boolean; shiftKey?: boolean };

/** Bare keys (N, /, ?) only count outside text fields: otherwise nobody can type "n". */
export function interpret(e: Key, typing: boolean, mac = IS_MAC): Action | null {
  // Function key doesn't produce text: it counts even with focus in a field.
  if (e.key === "F11" && !e.altKey && !e.ctrlKey && !e.metaKey) return { type: "fullscreen" };
  // Like a browser's address-bar shortcut: opens the search even while typing elsewhere.
  const mod = mac ? e.metaKey && !e.ctrlKey : e.ctrlKey && !e.metaKey;
  if (mod && !e.altKey && e.shiftKey && e.code === "KeyP") return { type: "palette" };
  if (mod && !e.altKey && e.code === "KeyK") return { type: "globalSearch" };
  if (mod && !e.altKey && !e.shiftKey && e.code === "Comma") return { type: "settings" };
  if (e.altKey && !e.ctrlKey && !e.metaKey) {
    const n = /^Digit([1-9])$/.exec(e.code);
    if (n) return { type: "tab", index: Number(n[1]) };
    if (e.code === "KeyL") return { type: "lock" };
    if (e.code === "KeyP") return { type: "privacy" };
    return null;
  }
  if (typing || e.ctrlKey || e.metaKey || e.altKey) return null;
  const digit = /^Digit([1-9])$/.exec(e.code);
  if (digit && !e.shiftKey) return { type: "tab", index: Number(digit[1]) };
  if (e.key === "?") return { type: "help" };
  if (e.key === "/") return { type: "focus", target: "search" };
  if (e.key === "n" || e.key === "N") return { type: "focus", target: "new" };
  return null;
}

function isTyping(target: EventTarget | null): boolean {
  const el = target as HTMLElement | null;
  return !!el && (el.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(el.tagName));
}

export function useShortcuts(active: boolean, run: (a: Action) => void) {
  const ref = useRef(run);
  ref.current = run;
  useEffect(() => {
    if (!active) return;
    const onKeyDown = (e: KeyboardEvent) => {
      // A tab that already answered the key keeps it: "/" on a forge opened its dialog and then focused the field behind.
      if (e.defaultPrevented) return;
      const action = interpret(e, isTyping(e.target));
      if (!action) return;
      e.preventDefault();
      ref.current(action);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [active]);
}

/** Focuses the field marked with `data-shortcut` in the panel; a button (e.g. notes' "+") is clicked. */
export function focusShortcut(target: "search" | "new", panel = '[role="tabpanel"]'): boolean {
  const el = document.querySelector<HTMLElement>(`${panel} [data-shortcut="${target}"]`);
  if (!el) return false;
  if (el.tagName === "BUTTON") el.click();
  else el.focus();
  return true;
}

/** After a tab switch the new panel isn't rendered yet; scoping to its id keeps the old panel's "+" from firing. */
export function focusShortcutSoon(target: "search" | "new", panelId: string, tries = 10): void {
  if (focusShortcut(target, `#${panelId}`) || tries <= 0) return;
  setTimeout(() => focusShortcutSoon(target, panelId, tries - 1), 30);
}
