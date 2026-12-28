import { afterEach, expect, mock, test } from "bun:test";
import { act } from "react";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import type { Task } from "../../lib/api";
import type { TrayPlan } from "./agendaTrayPlan";

const sent: string[] = [];
let failTime = "";
mock.module("@tauri-apps/api/core", () => ({
  invoke: async (cmd: string, args?: { time?: string }) => {
    if (cmd === "task_set_schedule") {
      sent.push(String(args?.time));
      if (failTime && args?.time === failTime) throw "falhou";
    }
    return null;
  },
}));

const { useAgendaBooking } = await import("./useAgendaBooking");

const task = (id: string): Task => ({ id, title: id, done: false, day: "2026-10-09", created_at: 1, updated_at: 1 });
const planned: TrayPlan[] = [
  { task: task("a"), time: "11:15" },
  { task: task("b"), time: "11:45" },
  { task: task("c"), time: "12:15" },
];

function Harness({ onError, onBooked, onScheduled }: { onError: (m: string) => void; onBooked: (m: string) => void; onScheduled: () => void }) {
  const { schedule, scheduleAll, schedulingAllBusy } = useAgendaBooking({ onError, onBooked, onScheduled });
  return (
    <button type="button" disabled={schedulingAllBusy} onClick={() => void scheduleAll(planned)}>
      run {String(schedulingAllBusy)} {String(typeof schedule)}
    </button>
  );
}

afterEach(() => {
  cleanup();
  sent.length = 0;
  failTime = "";
});

test("schedule all books in order, reloads once and confirms with one toast", async () => {
  const booked: string[] = [];
  let reloads = 0;
  render(<Harness onError={() => {}} onBooked={(m) => booked.push(m)} onScheduled={() => (reloads += 1)} />);
  await act(async () => {
    fireEvent.click(screen.getByRole("button"));
  });
  expect(sent).toEqual(["11:15", "11:45", "12:15"]);
  expect(reloads).toBe(1);
  expect(booked).toEqual(["3 tarefas agendadas no primeiro tempo livre"]);
});

test("an error stops the batch, reports it and still reloads once", async () => {
  failTime = "11:45";
  const errors: string[] = [];
  const booked: string[] = [];
  let reloads = 0;
  render(<Harness onError={(m) => errors.push(m)} onBooked={(m) => booked.push(m)} onScheduled={() => (reloads += 1)} />);
  await act(async () => {
    fireEvent.click(screen.getByRole("button"));
  });
  expect(sent).toEqual(["11:15", "11:45"]);
  expect(errors).toEqual(["falhou"]);
  expect(booked).toEqual([]);
  expect(reloads).toBe(1);
});
