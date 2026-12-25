import { useEffect, type RefObject } from "react";
import { api } from "../../lib/api";

export type Size = { w: number; h: number };

const DURATION_MS = 620;
/** How far past the target the spring goes, as a share of the distance; the window needs that much extra room. */
export const OVERSHOOT = 0.07;
/** A digit more or less is not a new view. */
const NUDGE_PX = 12;

/** A damped spring sampled into a CSS easing: goes a little past the target, then settles. */
export const SPRING = `linear(${Array.from({ length: 40 }, (_, i) => {
  const t = (i / 40) * 7.5;
  return (1 - Math.exp(-0.78 * t) * (Math.cos(0.9 * t) + 0.87 * Math.sin(0.9 * t))).toFixed(3);
}).join(", ")}, 1)`;
const PLAIN = "cubic-bezier(0.2, 0.8, 0.2, 1)";

/** Big enough for both ends and the overshoot, so nothing is clipped on the way. */
export const roomFor = (from: Size, to: Size): Size => ({
  w: Math.max(from.w, to.w) + Math.abs(to.w - from.w) * OVERSHOOT,
  h: Math.max(from.h, to.h) + Math.abs(to.h - from.h) * OVERSHOOT,
});

const easing = () => (globalThis.CSS?.supports?.("transition-timing-function", "linear(0, 1)") ? SPRING : PLAIN);
const moves = () => typeof window !== "undefined" && !!window.matchMedia?.("(prefers-reduced-motion: no-preference)").matches;

/**
 * Keeps `shell` as big as `inner` and the native window as big as the shell. The window is resized twice per change
 * (room first, exact size after), never per frame: moving a native window sixty times a second stutters.
 */
export function useGrow(content: RefObject<HTMLElement | null>, shell: RefObject<HTMLElement | null>, inner: RefObject<HTMLElement | null>, scale: number) {
  useEffect(() => {
    const [box, el, child] = [content.current, shell.current, inner.current];
    if (!box || !el || !child || typeof ResizeObserver === "undefined") return;
    const fit = (s: Size) => {
      const pad = 2 * (parseFloat(getComputedStyle(box).paddingLeft) || 0);
      const px = (v: number) => Math.ceil(((v + pad) * scale) / 100);
      return api.stripResize(px(s.w), px(s.h)).catch(() => {});
    };
    let turn = 0;
    let running: Animation | undefined;
    let shown: Size | null = null;
    const change = () => {
      const border = el.offsetWidth - el.clientWidth;
      const to = { w: Math.ceil(child.offsetWidth) + border, h: Math.ceil(child.offsetHeight) + border };
      if (child.offsetWidth === 0 || (shown && shown.w === to.w && shown.h === to.h)) return;
      // Read before the cancel: an interrupted growth goes on from where it is.
      const from = running ? { w: parseFloat(getComputedStyle(el).width), h: parseFloat(getComputedStyle(el).height) } : shown;
      const mine = ++turn;
      running?.cancel();
      running = undefined;
      shown = to;
      el.style.width = `${to.w}px`;
      el.style.height = `${to.h}px`;
      if (!from || !moves() || !el.animate || (Math.abs(to.w - from.w) <= NUDGE_PX && to.h === from.h)) return void fit(to);
      const step = (s: Size) => ({ width: `${s.w}px`, height: `${s.h}px` });
      const anim = el.animate([step(from), step(to)], { duration: DURATION_MS, easing: easing() });
      child.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 200, delay: 60, fill: "backwards", easing: "ease-out" });
      running = anim;
      anim.pause();
      anim.onfinish = () => {
        running = undefined;
        void fit(to);
      };
      void fit(roomFor(from, to)).then(() => mine === turn && anim.play());
    };
    const watcher = new ResizeObserver(change);
    watcher.observe(child);
    change();
    return () => {
      turn++;
      running?.cancel();
      watcher.disconnect();
    };
  }, [content, shell, inner, scale]);
}

/** The row of items has no growth to follow: the window simply takes the size of its content. */
export function useFit(content: RefObject<HTMLElement | null>, scale: number) {
  useEffect(() => {
    const el = content.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    let last = "";
    const fit = () => {
      const { width, height } = el.getBoundingClientRect();
      const key = `${Math.ceil(width)}x${Math.ceil(height)}`;
      if (key === last || width === 0) return;
      last = key;
      void api.stripResize(Math.ceil(width), Math.ceil(height)).catch(() => {});
    };
    const watcher = new ResizeObserver(fit);
    watcher.observe(el);
    fit();
    return () => watcher.disconnect();
  }, [content, scale]);
}
