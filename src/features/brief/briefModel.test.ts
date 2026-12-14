import { expect, test } from "bun:test";
import type { AgendaItem } from "../../lib/api";
import { axisRange, clock, greetingFor, meetingSpans, nowPosition, overlap, pendingInvites, place, rainRuns, taskSpan } from "./briefModel";

const at = (h: number, m = 0) => new Date(2026, 11, 14, h, m).toISOString();
const ev = (startH: number, endH: number, extra: Partial<AgendaItem> = {}): AgendaItem => ({ id: "e", title: "x", start: at(startH), end: at(endH), all_day: false, location: "", meet: "", link: "", ...extra });

test("meetings become spans; all-day and declined ones leave the axis", () => {
  const spans = meetingSpans([ev(10, 11), ev(9, 10, { response: "declined" }), ev(0, 24, { all_day: true })]);
  expect(spans).toEqual([{ start: 600, end: 660 }]);
});

test("a meeting with no usable end still gets a visible 30 minute mark", () => {
  expect(meetingSpans([ev(9, 9)])).toEqual([{ start: 540, end: 570 }]);
  expect(meetingSpans([{ ...ev(9, 10), end: "" }])).toEqual([{ start: 540, end: 570 }]);
});

test("a meeting that crosses midnight is clipped to the day", () => {
  const next = new Date(2026, 11, 15, 1).toISOString();
  expect(meetingSpans([{ ...ev(23, 23), end: next }])).toEqual([{ start: 1380, end: 1440 }]);
});

test("the axis is 8-18 and stretches only as far as an event outside it needs", () => {
  expect(axisRange([])).toEqual({ from: 8, to: 18 });
  expect(axisRange([{ start: 9 * 60, end: 10 * 60 }])).toEqual({ from: 8, to: 18 });
  expect(axisRange([{ start: 7 * 60 + 30, end: 8 * 60 }, { start: 17 * 60, end: 19 * 60 + 15 }])).toEqual({ from: 7, to: 20 });
  expect(axisRange([{ start: 0, end: 1440 }])).toEqual({ from: 0, to: 24 });
});

test("place gives percentages of the axis and clips to it", () => {
  const range = { from: 8, to: 18 };
  expect(place({ start: 9 * 60 + 30, end: 10 * 60 + 30 }, range)).toEqual({ top: 15, height: 10 });
  expect(place({ start: 6 * 60, end: 9 * 60 }, range)).toEqual({ top: 0, height: 10 });
  expect(place({ start: 19 * 60, end: 20 * 60 }, range)).toBeNull();
});

test("the now line is hidden outside the axis instead of sticking to an edge", () => {
  const range = { from: 8, to: 18 };
  expect(nowPosition(new Date(2026, 11, 14, 13), range)).toBe(50);
  expect(nowPosition(new Date(2026, 11, 14, 7, 59), range)).toBeNull();
  expect(nowPosition(new Date(2026, 11, 14, 18, 1), range)).toBeNull();
});

test("tasks with an HH:MM time get a 30 minute span, others none", () => {
  expect(taskSpan({ hora: "11:30" })).toEqual({ start: 690, end: 720 });
  expect(taskSpan({ hora: null })).toBeNull();
  expect(taskSpan({ hora: "25:99" })).toBeNull();
  expect(taskSpan({ hora: "24:00" })).toBeNull();
});

test("rain runs join consecutive likely hours of the asked day only", () => {
  const h = (at: string, rain: number) => ({ at, rain, temp: 20, condition: "rain" }) as never;
  const runs = rainRuns(
    [h("2026-12-14T14:00", 30), h("2026-12-14T15:00", 80), h("2026-12-14T16:00", 90), h("2026-12-14T18:00", 60), h("2026-12-15T09:00", 99)],
    "2026-12-14",
  );
  expect(runs).toEqual([
    { start: 900, end: 1020, peak: 90 },
    { start: 1080, end: 1140, peak: 60 },
  ]);
});

test("overlap counts shared minutes, not touching edges", () => {
  expect(overlap({ start: 900, end: 960 }, { start: 930, end: 1000 })).toBe(30);
  expect(overlap({ start: 900, end: 960 }, { start: 960, end: 1000 })).toBe(0);
});

test("clock pads, greeting follows the hour, invites need an answer", () => {
  expect(clock(9 * 60 + 5)).toBe("09:05");
  expect(greetingFor(new Date(2026, 11, 14, 8))).toBe("morning");
  expect(greetingFor(new Date(2026, 11, 14, 12))).toBe("afternoon");
  expect(greetingFor(new Date(2026, 11, 14, 18))).toBe("evening");
  expect(pendingInvites([ev(9, 10, { response: "needsAction" }), ev(9, 10, { response: "accepted" })])).toHaveLength(1);
});

test("overlapping spans share columns; separate ones keep the full width", async () => {
  const { lanes } = await import("./briefModel");
  expect(lanes([{ start: 540, end: 600 }, { start: 570, end: 630 }, { start: 700, end: 760 }])).toEqual([
    { lane: 0, of: 2 },
    { lane: 1, of: 2 },
    { lane: 0, of: 1 },
  ]);
  expect(lanes([])).toEqual([]);
});
