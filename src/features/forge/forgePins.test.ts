import { beforeEach, expect, test } from "bun:test";
import { loadPins, togglePin } from "./forgePins";

beforeEach(() => localStorage.clear());

test("pins survive a reload, flip on a second toggle and ignore a corrupted store", () => {
  const url = "https://github.com/acme/atlas/pull/1";
  const on = togglePin(loadPins(), url);
  expect([...loadPins()]).toEqual([url]);
  expect(on.has(url)).toBe(true);
  expect(togglePin(on, url).has(url)).toBe(false);
  expect(loadPins().size).toBe(0);
  localStorage.setItem("canto.forge.prPins", "{oops");
  expect(loadPins().size).toBe(0);
  localStorage.setItem("canto.forge.prPins", JSON.stringify([1, "ok"]));
  expect([...loadPins()]).toEqual(["ok"]);
});
