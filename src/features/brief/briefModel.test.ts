import { expect, test } from "bun:test";
import type { AgendaItem } from "../../lib/api";
import { clock, greetingFor, nowNext, pendingInvites, rainRuns } from "./briefModel";

const at = (h: number, m = 0) => new Date(2026, 11, 14, h, m).toISOString();
const ev = (startH: number, endH: number, extra: Partial<AgendaItem> = {}): AgendaItem => ({ id: "e", title: "x", start: at(startH), end: at(endH), all_day: false, location: "", meet: "", link: "", ...extra });

test("the Home shows the meeting under way and the next one, and counts the rest for later", () => {
  const day = [ev(7, 8, { id: "a" }), ev(9, 10, { id: "b" }), ev(11, 12, { id: "c" }), ev(14, 15, { id: "d" })];
  const r = nowNext(day, new Date(2026, 11, 14, 9, 21));
  expect(r.current?.item.id).toBe("b");
  expect(r.current?.left).toBe(39);
  expect(r.next?.item.id).toBe("c");
  expect(r.next?.in).toBe(99);
  expect(r.later).toBe(1);
});

test("between meetings only the next one shows; after the last one nothing is left", () => {
  const day = [ev(9, 10, { id: "b" }), ev(11, 12, { id: "c" })];
  const between = nowNext(day, new Date(2026, 11, 14, 10, 30));
  expect(between.current).toBeNull();
  expect(between.next?.item.id).toBe("c");
  expect(between.later).toBe(0);
  expect(nowNext(day, new Date(2026, 11, 14, 12, 0))).toEqual({ current: null, next: null, later: 0 });
});

test("declined and all-day events never count, and a meeting with no usable end still lasts 30 minutes", () => {
  const day = [ev(9, 10, { id: "no", response: "declined" }), ev(0, 24, { id: "all", all_day: true }), { ...ev(9, 9, { id: "short" }), end: "" }];
  const r = nowNext(day, new Date(2026, 11, 14, 9, 10));
  expect(r.current?.item.id).toBe("short");
  expect(r.current?.left).toBe(20);
  expect(r.next).toBeNull();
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

test("clock pads, greeting follows the hour, invites need an answer", () => {
  expect(clock(9 * 60 + 5)).toBe("09:05");
  expect(greetingFor(new Date(2026, 11, 14, 8))).toBe("morning");
  expect(greetingFor(new Date(2026, 11, 14, 12))).toBe("afternoon");
  expect(greetingFor(new Date(2026, 11, 14, 18))).toBe("evening");
  expect(pendingInvites([ev(9, 10, { response: "needsAction" }), ev(9, 10, { response: "accepted" })])).toHaveLength(1);
});
