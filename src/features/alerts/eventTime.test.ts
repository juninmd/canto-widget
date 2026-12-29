import { expect, test } from "bun:test";
import type { AgendaItem } from "../../lib/api";
import { eventRange, placeUrl, startsIn } from "./eventTime";

const at = (h: number, m = 0, s = 0, day = 9) => new Date(2026, 9, day, h, m, s);
const event = (over: Partial<AgendaItem> = {}): AgendaItem => ({
  id: "e1", title: "Daily", start: at(14).toISOString(), end: at(15).toISOString(), all_day: false, location: "", meet: "", link: "", ...over,
});

test("the count goes from minutes to seconds and then says for how long it has been running", () => {
  const said = [at(13, 50), at(13, 59, 0), at(13, 59, 15), at(14, 0, 0), at(14, 0, 59), at(14, 2, 30), at(15, 0, 0)].map((now) => startsIn(event(), now));
  expect(said).toEqual(["em 10 min", "em 1 min", "em 45 s", "começou agora", "começou agora", "começou há 2 min", "encerrado"]);
});

test("a long meeting stops counting minutes, and one without an end or a start never breaks", () => {
  expect(startsIn(event({ end: at(18).toISOString() }), at(15, 30))).toBe("agora");
  expect(startsIn(event({ end: "" }), at(14, 5))).toBe("começou há 5 min");
  expect(startsIn(event({ start: "" }), at(14))).toBe("");
  expect(startsIn(event({ all_day: true, start: "2026-10-09" }), at(14))).toBe("dia inteiro");
});

test("the range names the last day only when the event crosses into it", () => {
  expect(eventRange(event())).toBe("14:00 às 15:00");
  expect(eventRange(event({ end: at(2, 0, 0, 10).toISOString() }))).toContain("10/10 · 02:00");
  expect(eventRange(event({ end: "" }))).toBe("14:00");
  expect(eventRange(event({ all_day: true, start: "2026-10-09" }))).toBe("dia inteiro");
});

test("a place opens on the map and a link typed as the place opens itself", () => {
  expect(placeUrl("Rua A & B, 10")).toBe("https://www.google.com/maps/search/?api=1&query=Rua%20A%20%26%20B%2C%2010");
  expect(placeUrl(" https://zoom.example.com/j/1 ")).toBe("https://zoom.example.com/j/1");
  expect(placeUrl("javascript:alert(1)")).toStartWith("https://www.google.com/maps/");
});
