import { beforeEach, expect, test } from "bun:test";
import { loadClosed, toggleClosed } from "./forgeClosed";

beforeEach(() => localStorage.clear());

test("a section folds, survives a reload and unfolds again", () => {
  const closed = toggleClosed(loadClosed(), "github:authored");
  expect([...loadClosed()]).toEqual(["github:authored"]);
  expect(toggleClosed(closed, "github:authored").size).toBe(0);
  expect(loadClosed().size).toBe(0);
});

test("the same section of the other forge stays open", () => {
  toggleClosed(loadClosed(), "github:authored");
  expect(loadClosed().has("gitlab:authored")).toBe(false);
});

test("garbage in storage reads as nothing folded", () => {
  localStorage.setItem("canto.forge.closedSections", "{oops");
  expect(loadClosed().size).toBe(0);
  localStorage.setItem("canto.forge.closedSections", JSON.stringify([1, "a"]));
  expect([...loadClosed()]).toEqual(["a"]);
});
