import { afterEach, beforeEach, expect, mock, test } from "bun:test";

type Call = { cmd: string; args?: Record<string, unknown> };
const calls: Call[] = [];
let dayTasks: unknown[] = [];
let week: unknown[] = [];
let fail = false;

mock.module("@tauri-apps/api/core", () => ({
  invoke: async (cmd: string, args?: Record<string, unknown>) => {
    calls.push({ cmd, args });
    if (fail) throw "cofre trancado";
    if (cmd === "tasks_for_day") return dayTasks;
    if (cmd === "tasks_range") return week;
    return null;
  },
}));

const { resolveNoteLink } = await import("./noteLinkJump");

beforeEach(() => {
  calls.length = 0;
  dayTasks = [];
  week = [];
  fail = false;
});
afterEach(() => {
  fail = false;
});

test("an event link jumps to the agenda with that event id", async () => {
  expect(await resolveNoteLink("event", "e1", "2026-10-09")).toEqual({ target: "agenda", itemId: "e1" });
  expect(calls).toEqual([]);
});

test("a task on today jumps to Tasks with its id", async () => {
  dayTasks = [{ id: "t1", title: "Revisar o PR", day: "2026-10-09", done: false, created_at: 1, updated_at: 1 }];
  expect(await resolveNoteLink("task", "t1", "2026-10-09")).toEqual({ target: "tasks", itemId: "t1" });
  expect(calls.filter((c) => c.cmd === "tasks_range")).toHaveLength(0);
});

test("a task moved to another day of the week opens on the Planner with that day", async () => {
  week = [
    { day: "2026-10-08", tasks: [{ id: "t2", title: "Responder o time", day: "2026-10-08", done: false, created_at: 1, updated_at: 1 }] },
  ];
  expect(await resolveNoteLink("task", "t2", "2026-10-09")).toEqual({ target: "planner", itemId: "t2", day: "2026-10-08" });
  expect(calls.find((c) => c.cmd === "tasks_range")?.args).toEqual({ fromDay: "2026-10-05", toDay: "2026-10-11" });
});

test("a deleted task or a failing lookup still lands on the plain Tasks tab", async () => {
  expect(await resolveNoteLink("task", "gone", "2026-10-09")).toEqual({ target: "tasks", itemId: "gone" });
  fail = true;
  expect(await resolveNoteLink("task", "gone", "2026-10-09")).toEqual({ target: "tasks", itemId: "gone" });
});
