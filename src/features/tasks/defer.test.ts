import { expect, test } from "bun:test";
import { shiftDay, shortDay } from "./defer";

test("shiftDay adds calendar days across month, year and leap boundaries", () => {
  expect(shiftDay("2026-09-09", 1)).toBe("2026-09-10");
  expect(shiftDay("2026-09-09", 7)).toBe("2026-09-16");
  expect(shiftDay("2026-12-31", 1)).toBe("2027-01-01");
  expect(shiftDay("2028-02-28", 1)).toBe("2028-02-29");
  expect(shiftDay("2026-03-01", -1)).toBe("2026-02-28");
});

test("shortDay formats the moved day in the app's language", () => {
  expect(shortDay("2026-09-12")).toBe("12/09");
  expect(shortDay("2027-01-02")).toBe("02/01");
});
