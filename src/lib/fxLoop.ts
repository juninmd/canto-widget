import { subscribeWindowShown, windowShown } from "./windowShown";

/** The scenes move a fixed step per frame, drawn for 60 a second: a 144 Hz monitor must not play them faster. */
const STEP_MS = 1000 / 60;
/** An alert can wait for hours; past this the backdrop holds its last frame instead of drawing for nobody. */
export const FX_PLAY_MS = 20_000;

/** Plays a backdrop for a while each time the window shows up. Returns what stops it. */
export function playFx(draw: () => void): () => void {
  let raf = 0;
  let due = 0;
  let end = 0;
  const tick = (now: number) => {
    end ||= now + FX_PLAY_MS;
    if (now >= end) return;
    if (now + 1 >= due) {
      due = Math.max(due + STEP_MS, now);
      draw();
    }
    raf = requestAnimationFrame(tick);
  };
  const restart = () => {
    cancelAnimationFrame(raf);
    end = 0;
    if (windowShown()) raf = requestAnimationFrame(tick);
  };
  const stopWatching = subscribeWindowShown(restart);
  draw();
  restart();
  return () => {
    stopWatching();
    cancelAnimationFrame(raf);
  };
}
