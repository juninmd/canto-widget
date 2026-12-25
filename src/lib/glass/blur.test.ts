import { expect, test } from "bun:test";
import { blurred } from "./blur";
import type { Rgb } from "./color";

const image = (width: number, height: number, at: (x: number, y: number) => Rgb) =>
  Array.from({ length: width * height }, (_, i) => at(i % width, Math.floor(i / width)));

test("a flat picture stays the same color up to the border", () => {
  expect(blurred(image(8, 5, () => [120, 120, 120]), 8)).toEqual(image(8, 5, () => [120, 120, 120]));
});

test("a hard edge becomes a ramp and a lone bright dot stops standing out", () => {
  const row = blurred(image(32, 4, (x) => (x < 16 ? [0, 0, 0] : [255, 255, 255])), 32).slice(0, 32).map((p) => p[0]);
  expect(row[0]).toBe(0);
  expect(row[31]).toBe(255);
  for (let i = 1; i < 32; i++) expect(row[i]).toBeGreaterThanOrEqual(row[i - 1]);
  expect(Math.max(...row.map((v, i) => (i ? v - row[i - 1] : 0)))).toBeLessThan(60);
  const dot = blurred(image(32, 20, (x, y) => (x === 16 && y === 10 ? [255, 255, 255] : [0, 0, 0])), 32);
  expect(Math.max(...dot.map((p) => p[0]))).toBeLessThan(20);
});
