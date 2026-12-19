import { expect, test } from "bun:test";
import type { AgendaItem, Task } from "../../lib/api";
import {
  addDays,
  dayStats,
  eventsByDay,
  mondayOf,
  offsetInWeek,
  parseDay,
  weekBounds,
  weekDays,
  weekLabel,
} from "./plannerView";

const task = (id: string, done = false): Task => ({
  id,
  title: id,
  done,
  day: "2026-09-09",
  created_at: 1,
  updated_at: 1,
});

const event = (id: string, start: string, all_day = false): AgendaItem => ({
  id,
  title: id,
  start,
  end: start,
  all_day,
  location: "",
  meet: "",
  link: "",
});

test("weeks run Monday to Sunday and cross month and year boundaries", () => {
  expect(mondayOf("2026-09-24")).toBe("2026-09-21");
  expect(mondayOf("2026-09-21")).toBe("2026-09-21");
  expect(mondayOf("2026-09-27")).toBe("2026-09-21");
  expect(offsetInWeek("2026-09-27")).toBe(6);
  expect(weekDays("2026-09-28")).toEqual([
    "2026-09-28", "2026-09-29", "2026-09-30", "2026-10-01", "2026-10-02", "2026-10-03", "2026-10-04",
  ]);
  expect(addDays("2026-12-29", 7)).toBe("2027-01-05");
  expect(parseDay("2026-09-24").getDate()).toBe(24);
});

test("week bounds cover local midnight to the next Monday", () => {
  const bounds = weekBounds("2026-09-21");
  expect(bounds.fromDay).toBe("2026-09-21");
  expect(bounds.toDay).toBe("2026-09-27");
  expect(bounds.fromMs).toBe(new Date(2026, 8, 21).getTime());
  expect(bounds.toMs).toBe(new Date(2026, 8, 28).getTime());
  expect(weekLabel(weekDays("2026-09-28"))).toContain("2026");
});

test("day stats count total, open and done for every day of the strip", () => {
  const days = weekDays("2026-09-21");
  const groups = [
    { day: "2026-09-21", tasks: [task("a"), task("b", true)] },
    { day: "2026-09-23", tasks: [task("c")] },
  ];
  const stats = dayStats(days, groups);
  expect(stats["2026-09-21"]).toEqual({ total: 2, open: 1, done: 1 });
  expect(stats["2026-09-23"]).toEqual({ total: 1, open: 1, done: 0 });
  expect(stats["2026-09-22"]).toEqual({ total: 0, open: 0, done: 0 });
  expect(Object.keys(stats)).toHaveLength(7);
  expect(dayStats(days, null)["2026-09-21"]).toEqual({ total: 0, open: 0, done: 0 });
});

test("agenda events group by local day, all-day first and timed in chronological order", () => {
  const day = "2026-09-24";
  const early = event("early", new Date(2026, 8, 24, 9, 0).toISOString());
  const late = event("late", new Date(2026, 8, 24, 15, 30).toISOString());
  const allDay = event("all", day, true);
  const nextDay = event("next", new Date(2026, 8, 25, 0, 5).toISOString());
  const grouped = eventsByDay([late, allDay, nextDay, early]);
  expect(grouped[day].map((e) => e.id)).toEqual(["all", "early", "late"]);
  expect(grouped["2026-09-25"].map((e) => e.id)).toEqual(["next"]);
  expect(grouped[day]).toEqual([allDay, early, late]);
});
