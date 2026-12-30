import { useEffect, useRef, useState } from "react";
import { maxSize } from "../../lib/screenRoom";

/** An enlarged pull request with its files, comments and checks: as big as the screen allows, up to a size still easy to scan. */
export const PR_WIDE = 1360;
export const PR_TALL = 1060;

/** Under this an enlarged alert would not be worth its button. */
export const WORTH = 600;

/** The most of the screen an enlarged pull request may take; `used` is what stays outside it, in px. */
export function prRoom(screen: { width: number; height: number }, used: { x: number; y: number }, scale = 100) {
  return {
    width: Math.min(PR_WIDE, maxSize(screen.width, used.x, scale) ?? PR_WIDE),
    height: Math.min(PR_TALL, maxSize(screen.height, used.y, scale) ?? 640),
  };
}

/** A dialog over the alert (a picture, for one) answers `Esc` itself. */
export const overlayOpen = () => !!document.querySelector('[role="dialog"][aria-modal="true"]');

/** Which alert is enlarged, by its id. `Esc` first leaves the field being typed in, then goes back to the small size, and only then closes the alert. */
export function useEnlarged(id: string | undefined, onReading: (on: boolean) => void) {
  const [wide, setWide] = useState("");
  const big = !!id && wide === id;
  useEffect(() => onReading(big), [big, onReading]);

  useEffect(() => {
    if (!big) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape" || overlayOpen() || document.querySelector("[data-quick-actions], [data-snooze-menu]")) return;
      e.stopImmediatePropagation();
      if (e.target instanceof HTMLElement && e.target.matches("input, textarea")) e.target.blur();
      else setWide("");
    };
    window.addEventListener("keydown", onKey, true);
    return () => window.removeEventListener("keydown", onKey, true);
  }, [big]);

  // The button lives in a header that is drawn anew at the other size: the focus follows it.
  const before = useRef(big);
  useEffect(() => {
    if (before.current === big) return;
    before.current = big;
    document.querySelector<HTMLElement>("[data-enlarge]")?.focus({ preventScroll: true });
  }, [big]);

  return { big, toggle: () => setWide(big || !id ? "" : id) };
}
