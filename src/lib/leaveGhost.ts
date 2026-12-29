import { useLayoutEffect, type RefObject } from "react";
import { exitDuration } from "./motion";

/**
 * Lets a menu or dialog fade after it closes. The real one unmounts at once, so focus, state and tests see it gone;
 * what lingers for the exit time is an inert copy without ids, names or roles.
 */
function leaveGhost(el: HTMLElement | null, parent: Element | null): void {
  const ms = exitDuration();
  if (!ms || !el || !parent || typeof el.animate !== "function") return;
  const ghost = el.cloneNode(true) as HTMLElement;
  const from = el.querySelectorAll<HTMLElement>("*");
  const to = ghost.querySelectorAll<HTMLElement>("*");
  const scrolled = [...from].flatMap((node, i) => (node.scrollTop > 0 ? [[to[i], node.scrollTop] as const] : []));
  for (const node of [ghost, ...to]) for (const attr of ["id", "name", "role", "aria-live"]) node.removeAttribute(attr);
  ghost.inert = true;
  ghost.setAttribute("aria-hidden", "true");
  ghost.classList.add("canto-fantasma");
  // React removes the original in this same commit; still there a microtask later means StrictMode's rehearsal, not a close.
  queueMicrotask(() => {
    if (el.isConnected || !parent.isConnected) return;
    parent.append(ghost);
    for (const [node, top] of scrolled) node.scrollTop = top;
    ghost.animate([{ opacity: 1 }, { opacity: 0, transform: "scale(0.97)" }], { duration: ms, easing: "ease-in", fill: "forwards" });
    setTimeout(() => ghost.remove(), ms);
  });
}

/** Fades `root`, or the `selector` inside it, when `open` turns off. A layout effect: the copy is in place before the next paint. */
export function useLeaveGhost<T extends HTMLElement>(open: boolean, root: RefObject<T | null>, selector?: string): void {
  useLayoutEffect(() => {
    if (!open) return;
    const el = selector ? (root.current?.querySelector<HTMLElement>(selector) ?? null) : root.current;
    const parent = el?.parentElement ?? null;
    return () => leaveGhost(el, parent);
  }, [open, root, selector]);
}
