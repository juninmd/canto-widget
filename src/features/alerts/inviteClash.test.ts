import { expect, test } from "bun:test";
import type { AgendaItem } from "../../lib/api";
import { clashesOf } from "./inviteClash";

const at = (h: number, m = 0) => new Date(2026, 9, 13, h, m).toISOString();
const event = (id: string, start: string, end: string, over: Partial<AgendaItem> = {}): AgendaItem => ({ id, title: id, start, end, all_day: false, location: "", meet: "", link: "", ...over });
const invite = event("invite:e1", at(10), at(11, 30));
const ids = (items: AgendaItem[], of = invite) => clashesOf(of, items).map((e) => e.id);

test("only what overlaps counts, earliest first; touching the edges is free time", () => {
  expect(ids([event("late", at(11), at(12)), event("early", at(9), at(10, 5)), event("before", at(9), at(10)), event("after", at(11, 30), at(12))])).toEqual(["early", "late"]);
});

test("the invite itself, all-day events, refusals and other unanswered invites take no time", () => {
  const same = [at(10), at(11)] as const;
  expect(ids([
    event("e1", ...same, { response: "needsAction" }),
    event("day", "2026-10-13", "2026-10-14", { all_day: true }),
    event("no", ...same, { response: "declined" }),
    event("open", ...same, { response: "needsAction" }),
    event("maybe", ...same, { response: "tentative" }),
    event("mine", ...same),
  ])).toEqual(["maybe", "mine"]);
});

test("an invite with no usable time clashes with nothing", () => {
  const busy = [event("x", at(0), at(23))];
  expect(ids(busy, { ...invite, all_day: true })).toEqual([]);
  expect(ids(busy, { ...invite, end: "" })).toEqual([]);
});
