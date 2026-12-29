import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { useLeaveGhost } from "./leaveGhost";

/**
 * The keyboard and focus of a "⋯" menu (the WAI-ARIA menu button): opens on the checked item or the first one, arrows
 * rove, a click outside closes, and Escape, Tab or a pick hand focus back to the button.
 */
export function useMenu<Root extends HTMLElement = HTMLDivElement>() {
  const [open, setOpen] = useState(false);
  const root = useRef<Root>(null);
  const button = useRef<HTMLButtonElement>(null);
  const items = () => [...(root.current?.querySelectorAll<HTMLElement>('[role^="menuitem"]:not(:disabled)') ?? [])];

  useEffect(() => {
    if (!open) return;
    (items().find((item) => item.getAttribute("aria-checked") === "true") ?? items()[0])?.focus();
    const away = (e: PointerEvent) => {
      if (!root.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", away);
    return () => document.removeEventListener("pointerdown", away);
  }, [open]);

  useLeaveGhost(open, root, '[role="menu"]');

  const close = () => {
    setOpen(false);
    button.current?.focus();
  };
  /** Runs an item's action after the menu closed, so the action can move focus elsewhere. */
  const pick = (action: () => void) => () => {
    close();
    action();
  };

  function onKeyDown(e: KeyboardEvent) {
    if (!open) return;
    if (e.key === "Escape" || e.key === "Tab") {
      if (e.key === "Escape") e.stopPropagation();
      close();
      return;
    }
    const list = items();
    if (list.length === 0) return;
    const at = list.indexOf(document.activeElement as HTMLElement);
    const to = { ArrowDown: (at + 1) % list.length, ArrowUp: (at - 1 + list.length) % list.length, Home: 0, End: list.length - 1 }[e.key];
    if (to === undefined) return;
    e.preventDefault();
    list[to]?.focus();
  }

  return { open, setOpen, root, button, pick, onKeyDown };
}
