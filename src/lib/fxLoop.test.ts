import { afterEach, beforeEach, expect, test } from "bun:test";
import { FX_PLAY_MS, playFx } from "./fxLoop";
import { setWindowShown } from "./windowShown";

const real = { raf: globalThis.requestAnimationFrame, caf: globalThis.cancelAnimationFrame };
let next: FrameRequestCallback | null = null;
let now = 1000;

beforeEach(() => {
  setWindowShown(true);
  next = null;
  now = 1000;
  globalThis.requestAnimationFrame = (run) => ((next = run), 1);
  globalThis.cancelAnimationFrame = () => void (next = null);
});
afterEach(() => {
  globalThis.requestAnimationFrame = real.raf;
  globalThis.cancelAnimationFrame = real.caf;
  setWindowShown(true);
});

function pass(ms: number, hz: number) {
  for (const end = now + ms; now < end && next; now += 1000 / hz) {
    const run = next;
    next = null;
    run(now);
  }
}

test("a 144 Hz monitor plays the scene at the same speed as a 60 Hz one", () => {
  for (const hz of [60, 144, 165]) {
    let drawn = 0;
    const stop = playFx(() => drawn++);
    pass(5000, hz);
    stop();
    expect(drawn).toBeGreaterThan(290);
    expect(drawn).toBeLessThan(306);
  }
});

test("an alert left on screen stops drawing, and plays again when the window comes back", () => {
  let drawn = 0;
  const stop = playFx(() => drawn++);
  pass(FX_PLAY_MS + 1000, 60);
  expect(next === null).toBe(true);
  const held = drawn;
  setWindowShown(false);
  setWindowShown(true);
  pass(1000, 60);
  expect(drawn).toBeGreaterThan(held);
  setWindowShown(false);
  expect(next === null).toBe(true);
  stop();
});
