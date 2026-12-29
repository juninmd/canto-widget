import { useEffect, useRef, type RefObject } from "react";
import { useLeaveGhost } from "../lib/leaveGhost";

type Options = {
  /** Runs when Escape is pressed inside the dialog, including from a text field unless ignored. */
  onClose?: () => void;
  /** Keeps Escape from closing while the user is editing a field (a PR view with editors). */
  ignoreEscapeInField?: boolean;
  /** Turns the trap on while a conditionally rendered sheet is open. */
  enabled?: boolean;
  /** Control to focus on open; defaults to the first focusable inside the dialog. */
  initialFocus?: RefObject<HTMLElement | null>;
  /** Selector for the initial control, for sheets whose first choice is a marked item. */
  initialFocusSelector?: string;
  /** Where focus returns on close; defaults to whatever was focused when the dialog opened. */
  restoreFocus?: RefObject<HTMLElement | null>;
};

const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

/**
 * Dialog focus contract shared by every overlay: focus moves inside on open, Tab and Shift+Tab cycle
 * inside it, Escape closes it, and closing hands focus back to the control that opened it.
 */
export default function useModalFocus<T extends HTMLElement>(options: Options = {}) {
  const ref = useRef<T>(null);
  const latest = useRef(options);
  latest.current = options;
  const { enabled = true } = options;

  useEffect(() => {
    if (!enabled) return;
    const root = ref.current;
    const opener = document.activeElement as HTMLElement | null;
    const focusables = (): HTMLElement[] => {
      if (!root) return [];
      return [...root.querySelectorAll<HTMLElement>(FOCUSABLE)].filter((el) => !el.hasAttribute("disabled") && !el.closest("[hidden], [inert]"));
    };
    const selector = latest.current.initialFocusSelector;
    const initial =
      latest.current.initialFocus?.current ?? (selector ? root?.querySelector<HTMLElement>(selector) : null) ?? focusables()[0] ?? root;
    initial?.focus?.();

    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") {
        const field = /INPUT|TEXTAREA|SELECT/.test((e.target as HTMLElement | null)?.tagName ?? "");
        if (latest.current.ignoreEscapeInField && field) return;
        if (!latest.current.onClose) return;
        e.preventDefault();
        e.stopPropagation();
        latest.current.onClose();
        return;
      }
      if (e.key !== "Tab") return;
      const list = focusables();
      if (list.length === 0) {
        e.preventDefault();
        root?.focus?.();
        return;
      }
      const first = list[0];
      const last = list[list.length - 1];
      const active = document.activeElement;
      if (!root?.contains(active) || active === root) {
        e.preventDefault();
        (e.shiftKey ? last : first).focus();
      } else if (e.shiftKey && active === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && active === last) {
        e.preventDefault();
        first.focus();
      }
    }

    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      const target = latest.current.restoreFocus?.current ?? opener;
      target?.focus?.();
    };
  }, [enabled]);

  useLeaveGhost(enabled, ref);

  return ref;
}
