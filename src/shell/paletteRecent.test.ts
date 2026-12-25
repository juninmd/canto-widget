import { afterEach, expect, test } from "bun:test";
import { loadRecent, parseRecent, RECENT_KEY, RECENT_LIMIT, rememberRecent } from "./paletteRecent";

afterEach(() => localStorage.removeItem(RECENT_KEY));

test("a missing, corrupt or wrongly shaped stored list reads as empty", () => {
  expect(parseRecent(null)).toEqual([]);
  expect(parseRecent("not json")).toEqual([]);
  expect(parseRecent('{"id":"x"}')).toEqual([]);
  expect(parseRecent('["ok", 2, "", null]')).toEqual(["ok"]);
});

test("parsing removes duplicates and caps the list at five", () => {
  const raw = JSON.stringify(["a", "b", "a", "c", "d", "e", "f", "g"]);
  expect(parseRecent(raw)).toHaveLength(RECENT_LIMIT);
  expect(parseRecent(raw)).toEqual(["a", "b", "c", "d", "e"]);
});

test("remembering moves the action to the front and keeps the stored choice in sync", () => {
  expect(loadRecent()).toEqual([]);
  rememberRecent("a");
  rememberRecent("b");
  rememberRecent("a");
  expect(loadRecent()).toEqual(["a", "b"]);
  expect(JSON.parse(localStorage.getItem(RECENT_KEY)!)).toEqual(["a", "b"]);
});

test("remembering keeps only the five most recent actions", () => {
  for (const id of ["a", "b", "c", "d", "e", "f"]) rememberRecent(id);
  expect(loadRecent()).toEqual(["f", "e", "d", "c", "b"]);
});
