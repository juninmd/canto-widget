import { expect, test } from "bun:test";
import type { WidgetsConfig } from "../../lib/api";
import { add, adopt, current, duplicate, freeSpot, MAX_ARRANGEMENTS, MAX_WIDGETS, moveItem, newId, remove, removeArrangement, replace, restore, saveAs, TEMPLATES, widgetOf } from "./widgetsModel";

const empty = (): WidgetsConfig => ({ current: "a", arrangements: [{ id: "a", name: "", widgets: [] }] });

test("an id is one Rust accepts as part of a window's name", () => {
  for (let i = 0; i < 200; i++) expect(newId()).toMatch(/^[a-z0-9]{1,16}$/);
});

test("widgets added one after the other never land on the same place", () => {
  let cfg = empty();
  for (let i = 0; i < 8; i++) cfg = add(cfg, "day")!.cfg;
  const spots = current(cfg).widgets.map((w) => `${w.x},${w.y}`);
  expect(new Set(spots).size).toBe(8);
});

test("a hidden widget or one on another monitor does not take a place", () => {
  const taken = widgetOf("day", freeSpot([], null, "card"));
  const first = { x: taken.x, y: taken.y };
  expect(freeSpot([taken], null, "card")).not.toEqual(first);
  expect(freeSpot([{ ...taken, on: false }], null, "card")).toEqual(first);
  expect(freeSpot([{ ...taken, monitor: "HDMI-2" }], null, "card")).toEqual(first);
});

test("over the limit nothing is added, instead of Rust dropping the last one in silence", () => {
  let cfg = empty();
  for (let i = 0; i < MAX_WIDGETS; i++) cfg = add(cfg, "pc")!.cfg;
  expect(add(cfg, "pc")).toBeNull();
  expect(duplicate(cfg, current(cfg).widgets[0].id, "x")).toBeNull();
});

test("a copy of a locked, hidden widget can be seen and moved, and the original stays as it was", () => {
  const source = widgetOf("code", { locked: true, on: false, items: ["prs"] });
  const cfg: WidgetsConfig = { current: "a", arrangements: [{ id: "a", name: "", widgets: [source] }] };
  const made = duplicate(cfg, source.id, "😀".repeat(30))!;
  const [original, copy] = current(made.cfg).widgets;
  expect(original).toEqual(source);
  expect(copy).toMatchObject({ id: made.id, locked: false, on: true, items: ["prs"] });
  expect(copy.id).not.toBe(source.id);
  expect(Array.from(copy.name)).toHaveLength(24);
});

test("saving under a name leaves the set it came from alone", () => {
  const cfg = add(empty(), "day")!.cfg;
  const next = saveAs(cfg, " Casa ");
  expect(current(next).name).toBe("Casa");
  const emptied = remove(next, current(next).widgets[0].id);
  expect(current(emptied).widgets).toHaveLength(0);
  expect(emptied.arrangements[0].widgets).toHaveLength(1);
});

test("removing the set in use falls back to one that exists, and the last one stays", () => {
  const cfg = adopt(empty(), "Foco", TEMPLATES.focus());
  const back = removeArrangement(cfg, cfg.current);
  expect(back.current).toBe("a");
  expect(removeArrangement(back, "a")).toEqual(back);
});

test("a full list of sets takes no more", () => {
  let cfg = empty();
  for (let i = 0; i < MAX_ARRANGEMENTS + 3; i++) cfg = saveAs(cfg, `s${i}`);
  expect(cfg.arrangements).toHaveLength(MAX_ARRANGEMENTS);
});

test("each ready-made set starts without two widgets on the same spot", () => {
  for (const make of Object.values(TEMPLATES)) {
    const list = make();
    expect(new Set(list.map((w) => `${w.x},${w.y}`)).size).toBe(list.length);
    expect(new Set(list.map((w) => w.id)).size).toBe(list.length);
  }
});

test("an item moves one place and stops at the ends", () => {
  expect(moveItem(["cpu", "gpu", "disk"], "gpu", -1)).toEqual(["gpu", "cpu", "disk"]);
  expect(moveItem(["cpu", "gpu"], "cpu", -1)).toEqual(["cpu", "gpu"]);
  expect(moveItem(["cpu", "gpu"], "gpu", 1)).toEqual(["cpu", "gpu"]);
  expect(moveItem(["cpu"], "gpu", 1)).toEqual(["cpu"]);
});

test("undoing a removal keeps what changed since", () => {
  const [a, b] = [widgetOf("day"), widgetOf("pc", { x: 1 })];
  const before: WidgetsConfig = { current: "a", arrangements: [{ id: "a", name: "", widgets: [a, b] }] };
  const moved = { ...b, x: 0.3, top: false };
  expect(current(restore(replace(remove(before, a.id), moved), before)).widgets).toEqual([a, moved]);
});

test("undoing the removal of a set brings it back in use, in its place", () => {
  const cfg = adopt(empty(), "Foco", TEMPLATES.focus());
  expect(restore(removeArrangement(cfg, cfg.current), cfg)).toEqual(cfg);
});
