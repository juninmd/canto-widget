import { expect, test } from "bun:test";
import { parseQuickTask } from "./quickAdd";
import { dayLabel, quickAddPreview } from "./quickAddPreview";

const now = new Date(2026, 9, 9, 10, 6);

test("plain text and an empty field preview nothing", () => {
  expect(quickAddPreview("", "2026-10-09", now)).toEqual({ day: null, time: null, priority: null });
  expect(quickAddPreview("Daily", "2026-10-09", now)).toEqual({ day: null, time: null, priority: null });
});

test("time and priority tokens preview without a day when it is today", () => {
  expect(quickAddPreview("Daily às 9h30 !alta", "2026-10-09", now)).toEqual({
    day: null,
    time: "09:30",
    priority: "high",
  });
});

test("a day token for another day shows the formatted day", () => {
  expect(quickAddPreview("Pagar boleto amanha", "2026-10-09", now)).toEqual({
    day: "sáb., 10/10",
    time: null,
    priority: null,
  });
});

test("a day token for today stays out of the preview", () => {
  expect(quickAddPreview("Pagar boleto amanha", "2026-10-10", now)).toEqual({
    day: null,
    time: null,
    priority: null,
  });
});

test("a range reads only the start time and leaves the title untouched", () => {
  expect(quickAddPreview("Das 9h às 10h", "2026-10-09", now)).toEqual({
    day: null,
    time: "09:00",
    priority: null,
  });
  expect(parseQuickTask("Das 9h às 10h", now).title).toBe("Das 9h às 10h");
});

test("unrecognized tokens produce no chips", () => {
  expect(quickAddPreview("Revisar !urgente às 99h", "2026-10-09", now)).toEqual({
    day: null,
    time: null,
    priority: null,
  });
});

test("dayLabel handles the end of the year and leap day", () => {
  expect(dayLabel("2026-12-31")).toContain("31/12");
  expect(dayLabel("2028-02-29")).toContain("29/02");
});
