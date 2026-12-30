import { useCallback, useEffect, useRef, useState } from "react";
import { after } from "./dueTimers";
import { overlayOpen } from "./enlarge";
import { useCursor } from "./useCursor";

/** A cursor only passing by opens nothing. */
export const OPEN_MS = 150;
/** Crossing a neighbor on the way to the details must not swap them. */
export const SWITCH_MS = 200;
export const LEAVE_MS = 260;

type Open = { id: string; how: "hover" | "pinned" | "arrived" } | null;

/**
 * Which alert shows its details. Hover opens and leaving closes; a click pins until another click, `Esc` or the window
 * losing focus; one that arrived open stays until the cursor has visited it.
 */
export function useAlertHover(ids: string[], onInside: (inside: boolean) => void) {
  const [open, setOpen] = useState<Open>(null);
  const now = useRef<Open>(null);
  const next = useRef<{ id: string | null; cancel: () => void } | null>(null);
  const visited = useRef(false);

  const cancel = useCallback(() => {
    next.current?.cancel();
    next.current = null;
  }, []);
  const show = useCallback(
    (to: Open) => {
      cancel();
      now.current = to;
      setOpen(to);
    },
    [cancel],
  );
  useEffect(() => cancel, [cancel]);

  const point = (el: Element | null) => {
    const inside = !!el?.closest("[data-alerts]");
    onInside(inside);
    const cur = now.current;
    if (cur?.how === "pinned") return;
    // Asked again with every move: the clock already running for the same answer goes on.
    const later = (id: string | null, ms: number) => {
      if (next.current?.id === id) return;
      cancel();
      next.current = { id, cancel: after(ms, () => show(id === null ? null : { id, how: "hover" })) };
    };
    if (!inside) {
      if (cur && (cur.how === "hover" || visited.current)) later(null, LEAVE_MS);
      else cancel();
      return;
    }
    visited.current = true;
    const id = el?.closest<HTMLElement>("[data-alert-id]")?.dataset.alertId;
    if (id && id !== cur?.id) later(id, cur ? SWITCH_MS : OPEN_MS);
    else cancel();
  };
  // Once the shell speaks, the page's own late events stop counting.
  const native = useRef(false);
  useCursor((el) => {
    native.current = true;
    point(el);
  });

  const pin = (id: string) => show({ id, how: "pinned" });
  const toggle = (id: string) => (now.current?.id === id && now.current.how === "pinned" ? show(null) : pin(id));
  const hover = (id: string) => now.current?.how !== "pinned" && show({ id, how: "hover" });
  const arrive = (id: string) => {
    if (now.current?.how === "pinned") return;
    visited.current = false;
    show({ id, how: "arrived" });
  };

  const gone = open !== null && !ids.includes(open.id);
  useEffect(() => {
    if (gone) show(null);
  }, [gone, show]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && !overlayOpen() && show(null);
    const onBlur = () => now.current?.how === "pinned" && show(null);
    window.addEventListener("keydown", onKey);
    window.addEventListener("blur", onBlur);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("blur", onBlur);
    };
  }, [show]);

  return {
    open: gone ? null : (open?.id ?? null),
    pinned: open?.how === "pinned" && !gone,
    pin,
    toggle,
    hover,
    arrive,
    pointer: {
      onPointerOver: (e: React.PointerEvent) => e.pointerType !== "touch" && !native.current && point(e.target as Element),
      onPointerLeave: (e: React.PointerEvent) => e.pointerType !== "touch" && !native.current && point(null),
    },
  };
}
