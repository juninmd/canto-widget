import { exitDuration } from "./motion";

/** The switches surface.css draws as underlined text: Sonido's sub-tabs and the segmented boxes. */
const GROUP = '.sn-subtabs, .flex[class~="p-0.5"]';
const CHOSEN = ':is([aria-selected="true"], [aria-pressed="true"], [aria-checked="true"])';
const SLIDE_MS = 280;

/**
 * One listener for every switch of the window: the underline of the new choice starts where the old one was.
 * It only measures on a click or a key, and moves the `::after` with a transform.
 */
export function followUnderlines(root: Document = document): () => void {
  const slide = (e: Event) => {
    if (!exitDuration()) return;
    const group = (e.target as Element | null)?.closest?.(GROUP);
    const old = group?.querySelector(CHOSEN);
    if (!group || !old) return;
    const was = old.getBoundingClientRect();
    requestAnimationFrame(() => {
      const now = group.querySelector<HTMLElement>(CHOSEN);
      if (!now || now === old || typeof now.animate !== "function") return;
      const is = now.getBoundingClientRect();
      if (!is.width || !was.width) return;
      const from = `translate(${was.left - is.left}px, ${was.bottom - is.bottom}px) scaleX(${was.width / is.width})`;
      now.animate([{ transform: from }, { transform: "none" }], { duration: SLIDE_MS, easing: "cubic-bezier(0.2, 0, 0, 1)", pseudoElement: "::after" });
    });
  };
  root.addEventListener("click", slide, true);
  root.addEventListener("keydown", slide, true);
  return () => {
    root.removeEventListener("click", slide, true);
    root.removeEventListener("keydown", slide, true);
  };
}
