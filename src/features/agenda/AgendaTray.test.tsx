import { afterEach, expect, test } from "bun:test";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import type { Task } from "../../lib/api";
import type { PlanBlock } from "../tasks/dayPlan";
import { ToastProvider } from "../../lib/toast";
import AgendaTray from "./AgendaTray";

const task = (id: string, title: string, extra: Partial<Task> = {}): Task => ({
  id,
  title,
  done: false,
  day: "2026-10-09",
  created_at: 1,
  updated_at: 1,
  ...extra,
});
const block = (id: string, start: number, end: number): PlanBlock => ({
  id,
  title: id,
  start,
  end,
  kind: "event",
  clash: false,
  lane: 0,
  lanes: 1,
});
const NOW = 10 * 60 + 6;
const busyMorning = [block("plan", 10 * 60, 10 * 60 + 45), block("cafe", 10 * 60 + 30, 11 * 60), block("t1", 10 * 60 + 30, 11 * 60 + 15)];
const tasks = [task("a", "Responder o time"), task("b", "Marcar consulta de rotina")];

function show(props: Partial<Parameters<typeof AgendaTray>[0]> = {}) {
  return render(
    <ToastProvider>
      <AgendaTray tasks={tasks} blocks={busyMorning} nowMin={NOW} onSchedule={() => {}} {...props} />
    </ToastProvider>,
  );
}

afterEach(cleanup);

test("chips show the exact time one tap will book", () => {
  show();
  expect(screen.getByRole("button", { name: /Responder o time.*11:15/ })).toBeTruthy();
  expect(screen.getByRole("button", { name: /Marcar consulta de rotina.*11:45/ })).toBeTruthy();
});

test("clicking a chip schedules that task at its exact time", () => {
  const calls: [string, string][] = [];
  show({ onSchedule: (t, time) => calls.push([t.id, time]) });
  fireEvent.click(screen.getByRole("button", { name: /Marcar consulta de rotina/ }));
  expect(calls).toEqual([["b", "11:45"]]);
});

test("schedule all appears only with two or more tasks and at least one slot", () => {
  const { unmount } = show({ onScheduleAll: () => {} });
  expect(screen.getByRole("button", { name: "agendar todas (2)" })).toBeTruthy();
  unmount();
  const one = show({ tasks: [tasks[0]!], onScheduleAll: () => {} });
  expect(one.queryByRole("button", { name: /agendar todas/ })).toBeNull();
  one.unmount();
  const full = show({ blocks: [block("all", 0, 24 * 60)], onScheduleAll: () => {} });
  expect(full.queryByRole("button", { name: /agendar todas/ })).toBeNull();
});

test("clicking schedule all passes the planned list with each task's time", () => {
  const planned: unknown[] = [];
  show({ onScheduleAll: (p) => planned.push(...p) });
  fireEvent.click(screen.getByRole("button", { name: "agendar todas (2)" }));
  expect(planned.map((p) => p as { task: Task; time: string | null })).toEqual([
    { task: tasks[0]!, time: "11:15" },
    { task: tasks[1]!, time: "11:45" },
  ]);
});

test("tasks with no free slot are disabled and say so", () => {
  show({ blocks: [block("all", 0, 24 * 60)] });
  const chip = screen.getByRole("button", { name: /Responder o time/ });
  expect((chip as HTMLButtonElement).disabled).toBe(true);
  expect(chip.textContent).toContain("sem horário livre hoje");
});
