import { expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { OVERSHOOT, roomFor } from "./useGrow";

const css = readFileSync(new URL("../../styles.css", import.meta.url), "utf8");
const stops = (css.match(/--ease-mola: linear\(([^)]+)\)/)?.[1] ?? "").split(", ").map(Number);

test("the spring starts at rest, passes the target a little and ends exactly on it", () => {
  expect(stops[0]).toBe(0);
  expect(stops.at(-1)).toBe(1);
  expect(Math.max(...stops)).toBeGreaterThan(1.02);
  expect(Math.max(...stops) - 1).toBeLessThanOrEqual(OVERSHOOT);
  expect(stops.every(Number.isFinite)).toBe(true);
});

test("a spring never drives a fade out or a movement with steps of its own, where it would bounce at each step", () => {
  const all = css + readFileSync(new URL("../../motion.css", import.meta.url), "utf8");
  const sprung = [...all.matchAll(/(canto-[\w-]+) \d+ms var\(--ease-mola\)/g)].map((m) => m[1]);
  expect(sprung).toContain("canto-menu");
  for (const name of new Set(sprung)) {
    const body = all.match(new RegExp(`@keyframes ${name} \\{([^]*?)\\n {0,2}\\}`))?.[1] ?? "";
    expect(body.trim(), name).toStartWith("from {");
    expect(body.match(/\{/g)?.length, name).toBe(1);
  }
});

test("the window has room for both ends and the overshoot, growing or shrinking", () => {
  const [pill, day] = [{ w: 200, h: 32 }, { w: 320, h: 232 }];
  for (const room of [roomFor(pill, day), roomFor(day, pill)]) {
    expect(room.w).toBeCloseTo(328.4);
    expect(room.h).toBeCloseTo(246);
  }
});
