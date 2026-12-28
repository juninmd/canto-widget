/** Pixels the pointer must travel before a press on the pill becomes a drag (below that it is still a click). */
export const DRAG_SLOP = 4;

/** Where the window is held, in the terms its own command wants. */
export type DragSend<G> = (grab: G, commit: boolean) => Promise<unknown>;

/**
 * Dragging a small window (the pill, a widget) around the screen. The app reads the real cursor (the window moves under it), so the page
 * only says "still dragging" and where it was held; the drop saves the place. `moved()` tells the click that
 * follows a drop to stand down.
 */
export function createPillDrag<G>(send: DragSend<G>) {
  let press: { x: number; y: number; grab: G } | null = null;
  let dragging = false;
  /** The move on its way: one at a time, and the drop goes after it, or an older place would win. */
  let busy: Promise<unknown> | null = null;
  let swallow = false;
  const tell = (grab: G, commit: boolean) => send(grab, commit).catch(() => {});
  return {
    down(x: number, y: number, grab: G) {
      press = { x, y, grab };
      dragging = false;
      swallow = false;
    },
    /** True once the press has become a drag (the caller captures the pointer then). */
    move(x: number, y: number): boolean {
      if (!press) return false;
      if (!dragging && Math.hypot(x - press.x, y - press.y) < DRAG_SLOP) return false;
      dragging = true;
      if (!busy) {
        busy = tell(press.grab, false).then(() => {
          busy = null;
        });
      }
      return true;
    },
    up() {
      if (press && dragging) {
        swallow = true;
        const { grab } = press;
        if (busy) void busy.then(() => tell(grab, true));
        else void tell(grab, true);
      }
      press = null;
      dragging = false;
    },
    /** Whether the click that ends a drag must be ignored (it is read once). */
    moved(): boolean {
      const was = swallow;
      swallow = false;
      return was;
    },
  };
}
