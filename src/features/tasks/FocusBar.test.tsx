import { afterEach, beforeEach, expect, mock, test } from "bun:test";
import { act } from "react";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";

const calls: { cmd: string; args?: Record<string, unknown> }[] = [];
mock.module("@tauri-apps/api/core", () => ({
  invoke: (cmd: string, args?: Record<string, unknown>) => {
    calls.push({ cmd, args });
    return Promise.resolve(null);
  },
}));

const { default: FocusBar } = await import("./FocusBar");
const { FocusBadge, FocusButton } = await import("./FocusControls");
const { focusStore } = await import("./focus");
const { cycleStore } = await import("./focusCycle");
const { ToastProvider } = await import("../../lib/toast");

const task = { id: "t1", title: "revisar PR", done: false, day: "2026-09-09", created_at: 1, updated_at: 1, estimate_min: 45, tracked_secs: 120 };

function mount() {
  render(
    <ToastProvider>
      <FocusButton task={task} />
      <FocusBadge task={task} />
      <FocusBar onDone={() => {}} onError={() => {}} />
    </ToastProvider>,
  );
}

beforeEach(() => (calls.length = 0));
afterEach(async () => {
  cleanup();
  focusStore.discard();
  cycleStore.endRest();
  localStorage.clear();
});

test("nothing is pinned until a task runs, and the row badge shows time against the estimate", () => {
  mount();
  expect(screen.queryByRole("region", { name: "tarefa em foco" })).toBeNull();
  expect(screen.getByText("2/45 min")).toBeTruthy();
});

test("starting a task pins the bar with its clock and estimate, and pausing hides it", async () => {
  mount();
  await act(async () => {
    fireEvent.click(screen.getByLabelText("iniciar foco em revisar PR"));
  });
  const bar = screen.getByRole("region", { name: "tarefa em foco" });
  expect(bar.textContent).toContain("revisar PR");
  expect(screen.getByRole("timer").textContent).toBe("02:00 / 45 min");
  await act(async () => {
    fireEvent.click(screen.getByText("Pausar"));
  });
  expect(screen.queryByRole("region", { name: "tarefa em foco" })).toBeNull();
});

test("finishing from the bar marks the task done", async () => {
  mount();
  await act(async () => {
    fireEvent.click(screen.getByLabelText("iniciar foco em revisar PR"));
  });
  await act(async () => {
    fireEvent.click(screen.getByText("Concluir"));
  });
  expect(calls.some((c) => c.cmd === "task_complete" && c.args?.id === "t1")).toBe(true);
  expect(screen.queryByRole("region", { name: "tarefa em foco" })).toBeNull();
});

test("a double-click on Concluir completes the task once", async () => {
  mount();
  await act(async () => {
    fireEvent.click(screen.getByLabelText("iniciar foco em revisar PR"));
  });
  await act(async () => {
    const done = screen.getByText("Concluir");
    fireEvent.click(done);
    fireEvent.click(done);
  });
  expect(calls.filter((c) => c.cmd === "task_complete").length).toBe(1);
});

test("with cycles on, a finished block pauses the timer, counts it and starts the break bar", async () => {
  localStorage.setItem("canto.focusCycle", JSON.stringify({ on: true, blockMin: 25, breakMin: 5 }));
  mount();
  cycleStore.blockSecs("t1", 0);
  await act(async () => {
    await focusStore.start({ id: "t1", title: "revisar PR", estimateMin: 45, trackedSecs: 25 * 60 });
  });
  expect(focusStore.get()).toBeNull();
  const bar = screen.getByRole("region", { name: "pausa do foco" });
  expect(bar.textContent).toContain("revisar PR");
  expect(bar.textContent).toContain("pausa");
  expect(JSON.parse(localStorage.getItem("canto.focusBlocks") ?? "{}").n).toBe(1);
  expect(calls.some((c) => c.cmd === "task_add_time")).toBe(false);
});

test("the break bar goes back to the same task or is skipped", async () => {
  localStorage.setItem("canto.focusCycle", JSON.stringify({ on: true, blockMin: 25, breakMin: 5 }));
  cycleStore.finishBlock({ id: "t1", title: "revisar PR", estimateMin: 45, trackedSecs: 1500 }, { on: true, blockMin: 25, breakMin: 5 });
  mount();
  await act(async () => {
    fireEvent.click(screen.getByText("Voltar ao foco"));
  });
  expect(screen.queryByRole("region", { name: "pausa do foco" })).toBeNull();
  expect(focusStore.get()?.id).toBe("t1");
  expect(focusStore.get()?.savedSecs).toBe(1500);

  await act(async () => {
    await focusStore.stop();
  });
  await act(async () => {
    cycleStore.finishBlock({ id: "t1", title: "revisar PR", estimateMin: 45, trackedSecs: 1500 }, { on: true, blockMin: 25, breakMin: 5 });
  });
  await act(async () => {
    fireEvent.click(screen.getByText("Pular pausa"));
  });
  expect(screen.queryByRole("region", { name: "pausa do foco" })).toBeNull();
  expect(focusStore.get()).toBeNull();
});

test("with cycles off nothing pauses by itself, however long the block", async () => {
  mount();
  cycleStore.blockSecs("t1", 0);
  await act(async () => {
    await focusStore.start({ id: "t1", title: "revisar PR", estimateMin: 45, trackedSecs: 25 * 60 });
  });
  expect(focusStore.get()?.id).toBe("t1");
  expect(screen.queryByRole("region", { name: "pausa do foco" })).toBeNull();
});
