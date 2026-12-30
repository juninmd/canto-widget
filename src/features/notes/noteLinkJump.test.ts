import { afterEach, beforeEach, expect, mock, test } from "bun:test";

type Call = { cmd: string; args?: Record<string, unknown> };
const calls: Call[] = [];
let dayTasks: unknown[] = [];
let found: unknown[] = [];
let fail = false;

mock.module("@tauri-apps/api/core", () => ({
  invoke: async (cmd: string, args?: Record<string, unknown>) => {
    calls.push({ cmd, args });
    if (fail) throw "cofre trancado";
    if (cmd === "tasks_for_day") return dayTasks;
    if (cmd === "task_find") return found;
    return null;
  },
}));

const { resolveNoteLink } = await import("./noteLinkJump");

beforeEach(() => {
  calls.length = 0;
  dayTasks = [];
  found = [];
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
  expect(calls.filter((c) => c.cmd === "task_find")).toHaveLength(0);
});

test("a task moved to another day of the week opens on the Planner with that day", async () => {
  found = [{ id: "t2", title: "Responder o time", day: "2026-10-08", done: false, created_at: 1, updated_at: 1 }];
  expect(await resolveNoteLink("task", "t2", "2026-10-09")).toEqual({ target: "planner", itemId: "t2", day: "2026-10-08" });
  expect(calls.find((c) => c.cmd === "task_find")?.args).toEqual({ query: "t2", limit: 1 });
});

test("a task deferred to another month or already past opens on the Planner at that day", async () => {
  found = [{ id: "far", title: "Renovar o certificado", day: "2026-12-18", done: false, created_at: 1, updated_at: 1 }];
  expect(await resolveNoteLink("task", "far", "2026-10-09")).toEqual({ target: "planner", itemId: "far", day: "2026-12-18" });
  found = [{ id: "old", title: "Fechar o mês", day: "2025-11-30", done: true, created_at: 1, updated_at: 1 }];
  expect(await resolveNoteLink("task", "old", "2026-10-09")).toEqual({ target: "planner", itemId: "old", day: "2025-11-30" });
});

test("a deleted task, a non-id answer or a failing lookup still lands on the plain Tasks tab", async () => {
  expect(await resolveNoteLink("task", "gone", "2026-10-09")).toEqual({ target: "tasks", itemId: "gone" });
  found = [{ id: "other", title: "gone", day: "2026-12-18", done: false, created_at: 1, updated_at: 1 }];
  expect(await resolveNoteLink("task", "gone", "2026-10-09")).toEqual({ target: "tasks", itemId: "gone" });
  fail = true;
  expect(await resolveNoteLink("task", "gone", "2026-10-09")).toEqual({ target: "tasks", itemId: "gone" });
});
