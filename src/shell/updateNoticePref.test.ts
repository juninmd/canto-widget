import { expect, test } from "bun:test";
import { parseNoticeHours } from "./updateNoticePref";

test("nothing saved keeps checking every 6 h; 0 is a real choice (off)", () => {
  expect(parseNoticeHours(null)).toBe(6);
  expect(parseNoticeHours("0")).toBe(0);
  expect(parseNoticeHours("12")).toBe(12);
});

test("an empty saved value is treated as nothing saved, not as off", () => {
  expect(parseNoticeHours("")).toBe(6);
});

test("a value that is not offered falls back to the default", () => {
  expect(parseNoticeHours("7")).toBe(6);
  expect(parseNoticeHours("abc")).toBe(6);
});
