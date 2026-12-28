import { expect, test } from "bun:test";
import type { Task } from "../../lib/api";
import type { PlanBlock } from "../tasks/dayPlan";
import { planTray } from "./agendaTrayPlan";

const task = (id: string, extra: Partial<Task> = {}): Task => ({
  id,
  title: id,
  done: false,
  day: "2026-10-09",
  created_at: 1,
  updated_at: 1,
  ...extra,
});
const block = (id: string, start: number, end: number): PlanBlock => ({
  id,
  title: id,
  start,
  end,
  kind: "event",
  clash: false,
  lane: 0,
  lanes: 1,
});
const NOW = 10 * 60 + 6;
const busyMorning = [block("plan", 10 * 60, 10 * 60 + 45), block("cafe", 10 * 60 + 30, 11 * 60), block("t1", 10 * 60 + 30, 11 * 60 + 15)];

test("an empty tray plans nothing", () => {
  expect(planTray([], busyMorning, NOW)).toEqual([]);
});

test("one task gets the first free slot at 11:15", () => {
  expect(planTray([task("a")], busyMorning, NOW).map((p) => p.time)).toEqual(["11:15"]);
});

test("two tasks get consecutive free slots 11:15 and 11:45", () => {
  expect(planTray([task("a"), task("b")], busyMorning, NOW).map((p) => p.time)).toEqual(["11:15", "11:45"]);
});

test("each task's estimate_min is respected and pushes the next slot", () => {
  expect(planTray([task("a", { estimate_min: 45 }), task("b")], busyMorning, NOW).map((p) => p.time)).toEqual(["11:15", "12:00"]);
});

test("a fully booked day yields no slot", () => {
  expect(planTray([task("a")], [block("all", 0, 24 * 60)], NOW).map((p) => p.time)).toEqual([null]);
});

test("existing blocks are not mutated", () => {
  const blocks = busyMorning.map((b) => ({ ...b }));
  planTray([task("a"), task("b", { estimate_min: 45 })], blocks, NOW);
  expect(blocks).toEqual(busyMorning);
});
