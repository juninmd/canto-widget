import { expect, test } from "bun:test";
import { fractionLeft } from "./autoClose";

test("a new card has all its time and an old one has none", () => {
  expect(fractionLeft(1000, 1000, 15_000)).toBe(1);
  expect(fractionLeft(1000, 8500, 15_000)).toBeCloseTo(0.5);
  expect(fractionLeft(1000, 16_000, 15_000)).toBe(0);
  expect(fractionLeft(1000, 99_000, 15_000)).toBe(0);
});

test("a clock that went backwards never reports more than all of it", () => {
  expect(fractionLeft(5000, 1000, 15_000)).toBe(1);
});
