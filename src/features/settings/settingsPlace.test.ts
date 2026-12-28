import { afterEach, expect, test } from "bun:test";
import { GROUPS } from "./settingsGroups";
import { loadPlace, parsePlace, placeOf, savePlace } from "./settingsPlace";

afterEach(() => localStorage.removeItem("canto.settingsPlace"));

test("nothing saved, or a tab this device lacks, opens the first one", () => {
  const first = { group: "appearance", page: "all" } as const;
  expect(parsePlace(null)).toEqual(first);
  expect(parsePlace("nope/focus")).toEqual(first);
  expect(parsePlace("app/window", GROUPS.filter((g) => g.id !== "app"))).toEqual(first);
});

test("an unknown page keeps the tab and falls back to its first page", () => {
  expect(parsePlace("vault/gone")).toEqual({ group: "vault", page: "security" });
  expect(parsePlace("vault")).toEqual({ group: "vault", page: "security" });
});

test("the last place comes back", () => {
  savePlace({ group: "notifications", page: "forge" });
  expect(loadPlace()).toEqual({ group: "notifications", page: "forge" });
});

test("a section knows its tab and page", () => {
  expect(placeOf("google")).toEqual({ group: "accounts", page: "all" });
  expect(placeOf("backup")).toEqual({ group: "vault", page: "backup" });
});
