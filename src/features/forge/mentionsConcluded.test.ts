import { beforeEach, expect, test } from "bun:test";
import type { MentionRow } from "../../lib/api";
import { conclude, isConcluded, loadConcluded, reopen } from "./mentionsConcluded";

const row = (id: string, at = "2026-11-10T10:00:00Z") => ({ id, at }) as MentionRow;

beforeEach(() => localStorage.clear());

test("a concluded mention stays out until its thread has new activity, and reopening brings it back at once", () => {
  const a = row("a");
  const map = conclude(loadConcluded(), a);
  expect(isConcluded(map, a)).toBe(true);
  expect(isConcluded(map, row("a", "2026-11-11T09:00:00Z"))).toBe(false);
  expect(isConcluded(loadConcluded(), a)).toBe(true);
  expect(isConcluded(reopen(map, "a"), a)).toBe(false);
  expect(Object.keys(loadConcluded())).toEqual([]);
});

test("the store keeps only the newest 500 and ignores a corrupted value", () => {
  let map = loadConcluded();
  for (let i = 0; i < 502; i++) map = conclude(map, row(`m${i}`));
  expect(Object.keys(map)).toHaveLength(500);
  expect("m0" in map).toBe(false);
  expect("m501" in map).toBe(true);
  localStorage.setItem("canto.forge.mentionsConcluded", "[1,2]");
  expect(loadConcluded()).toEqual({});
  localStorage.setItem("canto.forge.mentionsConcluded", JSON.stringify({ x: 3, y: "t" }));
  expect(loadConcluded()).toEqual({ y: "t" });
});
