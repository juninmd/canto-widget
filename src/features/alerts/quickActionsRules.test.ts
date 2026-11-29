import { expect, test } from "bun:test";
import type { AgendaItem } from "../../lib/api";
import { pickMethod, quickActionsOf } from "./quickActionsRules";

const e = (id: string, tag?: string): AgendaItem => ({ id, title: "", start: "", end: "", all_day: false, location: "", meet: "", link: "", tag });

test("an invite is answered, never merged", () => {
  expect(quickActionsOf(e("invite:abc"), false)).toEqual(["accept", "maybe", "decline"]);
});
test("a PR that is ready can be merged, a red one can only be sent back", () => {
  expect(quickActionsOf(e("pr:1", "ready"), true)).toContain("merge");
  expect(quickActionsOf(e("pr:1", "ci"), true)).not.toContain("merge");
  expect(quickActionsOf(e("pr:1", "merged"), true)).toEqual([]);
});
test("a mention is answered or reacted to", () => {
  expect(quickActionsOf(e("mention:1"), true)).toEqual(["reply", "react"]);
});
test("meetings and status alerts have no quick actions", () => {
  expect(quickActionsOf(e("evt"), false)).toEqual([]);
  expect(quickActionsOf(e("status:x"), false)).toEqual([]);
});
test("squash is preferred and the project's own limits are respected", () => {
  expect(pickMethod(["merge", "squash"])).toBe("squash");
  expect(pickMethod(["rebase"])).toBe("rebase");
  expect(pickMethod([])).toBe("merge");
});
