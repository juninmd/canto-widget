import { afterEach, expect, test } from "bun:test";
import { blocksToday, breakAfter, createCycleStore, readCycle } from "./focusCycle";

afterEach(() => localStorage.clear());

const task = { id: "t1", title: "relatório", estimateMin: 90, trackedSecs: 1500 };
const cfg = { on: true, blockMin: 25, breakMin: 5 };

test("every fourth block of the day earns the long break, the others the short one", () => {
  expect([1, 2, 3, 4, 5, 8].map((n) => breakAfter(n, cfg))).toEqual([
    { long: false, minutes: 5 },
    { long: false, minutes: 5 },
    { long: false, minutes: 5 },
    { long: true, minutes: 15 },
    { long: false, minutes: 5 },
    { long: true, minutes: 15 },
  ]);
});

test("the cycle is off by default and ignores a stored value that is not on offer", () => {
  expect(readCycle()).toEqual({ on: false, blockMin: 25, breakMin: 5 });
  localStorage.setItem("canto.focusCycle", JSON.stringify({ on: true, blockMin: 7, breakMin: 10 }));
  expect(readCycle()).toEqual({ on: true, blockMin: 25, breakMin: 10 });
  localStorage.setItem("canto.focusCycle", "{not json");
  expect(readCycle().on).toBe(false);
});

test("a block counts from the moment its run is first seen, not from the seconds the task already had", () => {
  const store = createCycleStore();
  expect(store.blockSecs("t1", 1500)).toBe(0);
  expect(store.blockSecs("t1", 1500 + 61)).toBe(61);
  expect(store.blockSecs("t2", 40)).toBe(0);
});

test("finishing a block counts it, starts the break and going back starts a new block", () => {
  let t = 1_000_000;
  const store = createCycleStore(() => t);
  store.blockSecs("t1", 1500);
  const first = store.finishBlock(task, cfg);
  expect(first).toEqual({ long: false, minutes: 5, done: 1 });
  expect(store.get().rest?.until).toBe(t + 5 * 60_000);
  expect(blocksToday()).toBe(1);
  store.markOver();
  expect(store.get().rest?.over).toBe(true);
  store.endRest();
  expect(store.get().rest).toBeNull();
  expect(store.blockSecs("t1", 1500)).toBe(0);
  t += 1;
  store.finishBlock(task, cfg);
  store.finishBlock(task, cfg);
  expect(store.finishBlock(task, cfg)).toEqual({ long: true, minutes: 15, done: 4 });
});

test("yesterday's blocks do not count today", () => {
  localStorage.setItem("canto.focusBlocks", JSON.stringify({ day: "2000-01-01", n: 5 }));
  expect(blocksToday()).toBe(0);
});
