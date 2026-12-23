import { expect, test } from "bun:test";
import { groupsContiguous, moveTab, orderTabs, parseOrder } from "./tabOrder";
import { TABS, type Tab } from "./TabBar";

const ids = (tabs: { id: Tab }[]) => tabs.map((tab) => tab.id);
const pick = (...list: Tab[]) => TABS.filter((tab) => list.includes(tab.id));

test("a saved order keeps only known tabs once each; Ajustes and junk fall back to the shipped order", () => {
  expect(parseOrder('["github","tasks","github","sumiu","settings"]')).toEqual(["github", "tasks"]);
  expect(parseOrder(null)).toEqual([]);
  expect(parseOrder("{oops")).toEqual([]);
  expect(parseOrder('{"tasks":1}')).toEqual([]);
});

test("the saved order wins, a tab it doesn't know keeps its default place after it, and Ajustes stays last", () => {
  const tabs = pick("tasks", "notes", "agenda", "github", "settings");
  expect(ids(orderTabs(tabs, []))).toEqual(["tasks", "notes", "agenda", "github", "settings"]);
  expect(ids(orderTabs(tabs, ["github", "agenda"]))).toEqual(["github", "agenda", "tasks", "notes", "settings"]);
});

test("moving a visible tab keeps the hidden ones in their slots", () => {
  const visible: Tab[] = ["tasks", "notes", "github"];
  const moved = moveTab([], visible, "github", 0);
  expect(moved.filter((id) => visible.includes(id))).toEqual(["github", "tasks", "notes"]);
  // Clipboard sat between Notas and Agenda while hidden; it is still there.
  expect(moved.indexOf("clipboard")).toBe(TABS.findIndex((tab) => tab.id === "clipboard"));
  expect(moved).not.toContain("settings");
  expect(moveTab(moved, visible, "github", 2).filter((id) => visible.includes(id))).toEqual(["tasks", "notes", "github"]);
});

test("a move out of range or of a hidden tab changes nothing", () => {
  const visible: Tab[] = ["tasks", "notes"];
  const base = moveTab([], visible, "tasks", 0);
  expect(moveTab([], visible, "tasks", -1)).toEqual(base);
  expect(moveTab([], visible, "notes", 5)).toEqual(base);
  expect(moveTab([], visible, "github", 0)).toEqual(base);
});

test("group headings stay only while every group's tabs sit together", () => {
  expect(groupsContiguous(["day", "day", "code", "explore"])).toBe(true);
  expect(groupsContiguous(["code", "day", "day"])).toBe(true);
  expect(groupsContiguous(["day", "code", "day"])).toBe(false);
});
