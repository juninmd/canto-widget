import { expect, test } from "bun:test";
import { OVERSHOOT, roomFor, SPRING } from "./useGrow";

const stops = SPRING.slice("linear(".length, -1).split(", ").map(Number);

test("the spring starts at rest, passes the target a little and ends exactly on it", () => {
  expect(stops[0]).toBe(0);
  expect(stops.at(-1)).toBe(1);
  expect(Math.max(...stops)).toBeGreaterThan(1.02);
  expect(Math.max(...stops) - 1).toBeLessThanOrEqual(OVERSHOOT);
  expect(stops.every(Number.isFinite)).toBe(true);
});

test("the window has room for both ends and the overshoot, growing or shrinking", () => {
  const [pill, day] = [{ w: 200, h: 32 }, { w: 320, h: 232 }];
  for (const room of [roomFor(pill, day), roomFor(day, pill)]) {
    expect(room.w).toBeCloseTo(328.4);
    expect(room.h).toBeCloseTo(246);
  }
});
