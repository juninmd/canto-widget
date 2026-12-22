import { expect, mock, test } from "bun:test";

mock.module("@tauri-apps/api/core", () => ({ invoke: () => Promise.resolve(null) }));
const { clock, createFocusStore, isOver, minutesOf, FLUSH_MS } = await import("./focus");

test("clock shows minutes and seconds, and hours only past the hour", () => {
  expect(clock(0)).toBe("00:00");
  expect(clock(754)).toBe("12:34");
  expect(clock(3725)).toBe("1:02:05");
  expect(clock(-5)).toBe("00:00");
  expect(minutesOf(119)).toBe(1);
});

test("a task is over only past its estimate, and never without one", () => {
  expect(isOver(45 * 60, 45)).toBe(false);
  expect(isOver(45 * 60 + 1, 45)).toBe(true);
  expect(isOver(99999, null)).toBe(false);
});

function setup(every = 60_000) {
  let now = 1_000_000;
  const added: [string, number][] = [];
  let fail = false;
  const store = createFocusStore({
    now: () => now,
    every,
    add: (id, secs) => (fail ? Promise.reject(new Error("cofre trancado")) : Promise.resolve(added.push([id, secs]))),
  });
  return { store, added, advance: (ms: number) => (now += ms), failNext: (v: boolean) => (fail = v) };
}

test("pausing saves the elapsed seconds and clears the run", async () => {
  const { store, added, advance } = setup();
  await store.start({ id: "a", title: "A", estimateMin: 25, trackedSecs: 100 });
  advance(90_400);
  expect(store.totalSecs()).toBe(190);
  await store.stop();
  expect(added).toEqual([["a", 90]]);
  expect(store.get()).toBeNull();
});

test("starting another task saves the first one before switching", async () => {
  const { store, added, advance } = setup();
  await store.start({ id: "a", title: "A" });
  advance(30_000);
  await store.start({ id: "b", title: "B" });
  expect(added).toEqual([["a", 30]]);
  expect(store.get()?.id).toBe("b");
  await store.stop();
});

test("a failed save keeps the seconds for the next try and reports the error", async () => {
  const { store, added, advance, failNext } = setup();
  const errors: unknown[] = [];
  store.setHandlers({ onError: (e) => errors.push(e) });
  await store.start({ id: "a", title: "A" });
  advance(45_000);
  failNext(true);
  await store.stop();
  expect(errors).toHaveLength(1);
  expect(added).toEqual([]);
});

test("a failed save during a pause keeps the run so the next pause retries all the seconds", async () => {
  const { store, added, advance, failNext } = setup();
  store.setHandlers({ onError: () => {} });
  await store.start({ id: "a", title: "A" });
  advance(45_000);
  failNext(true);
  await store.stop();
  expect(store.get()?.id).toBe("a");
  expect(store.unflushed()).toBe(45);
  advance(15_000);
  failNext(false);
  await store.stop();
  expect(added).toEqual([["a", 60]]);
  expect(store.get()).toBeNull();
});

test("the periodic flush saves without ending the run and keeps sub-second remainders", async () => {
  const { store, added, advance } = setup(5);
  await store.start({ id: "a", title: "A" });
  advance(60_500);
  await new Promise((r) => setTimeout(r, 30));
  expect(added).toEqual([["a", 60]]);
  expect(store.get()?.id).toBe("a");
  expect(store.unflushed()).toBe(0);
  advance(500);
  expect(store.unflushed()).toBe(1);
  store.discard();
});

test("discard drops the run without saving, for a vault that just locked", async () => {
  const { store, added, advance } = setup();
  await store.start({ id: "a", title: "A" });
  advance(20_000);
  store.discard();
  expect(added).toEqual([]);
  expect(store.totalSecs()).toBe(0);
});

test("overlapping pauses save the elapsed seconds once, not once per click", async () => {
  const { store, added, advance } = setup();
  await store.start({ id: "a", title: "A", trackedSecs: 0 });
  advance(30_000);
  await Promise.all([store.stop(), store.stop()]);
  expect(added).toEqual([["a", 30]]);
});

test("msToNext aims at the run's own second and minute boundaries", async () => {
  const { store, advance } = setup();
  await store.start({ id: "a", title: "A", trackedSecs: 50 });
  advance(1_300);
  expect(store.msToNext(1000)).toBe(700);
  expect(store.msToNext(60_000)).toBe(8_700);
  expect(store.msToNext(60_000, 1000)).toBe(9_700);
  await store.stop();
});

test("stop or discard during an in-flight switch cancels the queued start", async () => {
  let now = 1_000_000;
  let release!: () => void;
  let holds = false;
  const added: [string, number][] = [];
  const store = createFocusStore({
    now: () => now,
    every: 60_000,
    add: (id, secs) => {
      added.push([id, secs]);
      return holds ? new Promise<void>((r) => (release = r)) : Promise.resolve();
    },
  });
  await store.start({ id: "a", title: "A" });
  now += 10_000;
  holds = true;
  const switching = store.start({ id: "b", title: "B" });
  await Promise.resolve();
  const stopping = store.stop();
  release();
  await Promise.all([switching, stopping]);
  expect(added).toEqual([["a", 10]]);
  expect(store.get()).toBeNull();
});

test("the timer flushes every five minutes, preserving exact elapsed seconds on pause or stop", async () => {
  expect(FLUSH_MS).toBe(5 * 60_000);
  const { store, added, advance } = setup(FLUSH_MS);
  await store.start({ id: "a", title: "A", trackedSecs: 10 });
  advance(299_999);
  expect(store.unflushed()).toBe(299);
  await store.stop();
  expect(added).toEqual([["a", 299]]);
  expect(store.get()).toBeNull();
});

test("hiding the page flushes immediately without ending the run", async () => {
  const { store, added, advance } = setup(FLUSH_MS);
  await store.start({ id: "a", title: "A", trackedSecs: 5 });
  advance(125_000);
  await store.flush();
  expect(added).toEqual([["a", 125]]);
  expect(store.get()?.id).toBe("a");
  expect(store.totalSecs()).toBe(130);
  expect(store.unflushed()).toBe(0);
  await store.stop();
  expect(added).toEqual([["a", 125]]);
});
