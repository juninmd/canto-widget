import { afterEach, beforeEach, expect, mock, test } from "bun:test";
import { act } from "react";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";

type Call = { cmd: string; args?: Record<string, unknown> };
type MockTask = { id: string; title: string; done: boolean; day: string; created_at: number; updated_at: number; repetir?: unknown };
const calls: Call[] = [];
const mk = (id: string, title: string, extra: Partial<MockTask> = {}): MockTask => ({
  id,
  title,
  done: false,
  day: "2026-09-09",
  created_at: 1,
  updated_at: 1,
  ...extra,
});
let list: MockTask[] = [];
let moveFails = "";

mock.module("@tauri-apps/api/core", () => ({
  invoke: (cmd: string, args?: Record<string, unknown>) => {
    calls.push({ cmd, args });
    if (cmd === "tasks_for_day") return Promise.resolve(list.map((task) => ({ ...task })));
    if (cmd === "task_move_day" && moveFails) return Promise.reject(moveFails);
    if (cmd === "task_move_day") {
      list = list.map((task) => (task.id === args?.id ? { ...task, day: String(args?.day) } : task));
      return Promise.resolve(null);
    }
    return Promise.resolve(null);
  },
}));

const { default: TasksTab } = await import("./TasksTab");
const { ToastProvider } = await import("../../lib/toast");

const errors: string[] = [];

async function mount() {
  render(
    <ToastProvider>
      <TasksTab today="2026-09-09" onError={(m) => errors.push(m)} />
    </ToastProvider>,
  );
  await act(async () => {
    await Promise.resolve();
  });
}

async function openDetails(title: string) {
  await act(async () => {
    fireEvent.click(screen.getByRole("button", { name: `horário, repetição, prioridade e PR de ${title}` }));
  });
}

beforeEach(() => {
  calls.length = 0;
  errors.length = 0;
  moveFails = "";
  list = [mk("t1", "comprar leite")];
});

afterEach(cleanup);

test("deferring a task to tomorrow moves it, confirms, and undo brings it back", async () => {
  await mount();
  await openDetails("comprar leite");
  const group = screen.getByRole("group", { name: "adiar comprar leite" });
  expect(group.textContent).toContain("adiar");

  await act(async () => {
    fireEvent.click(screen.getByRole("button", { name: "adiar comprar leite 1 dia" }));
  });
  expect(calls.filter((c) => c.cmd === "task_move_day").map((c) => c.args)).toEqual([
    { id: "t1", day: "2026-09-10" },
  ]);
  expect(await screen.findByText('tarefa "comprar leite" adiada para amanhã')).toBeTruthy();
  expect(list[0]?.day).toBe("2026-09-10");

  calls.length = 0;
  await act(async () => {
    fireEvent.click(screen.getByRole("button", { name: "desfazer" }));
  });
  expect(calls.filter((c) => c.cmd === "task_move_day").map((c) => c.args)).toEqual([
    { id: "t1", day: "2026-09-09" },
  ]);
  expect(list[0]?.day).toBe("2026-09-09");
});

test("quick defer offers a week or any date from the task details", async () => {
  await mount();
  await openDetails("comprar leite");
  await act(async () => {
    fireEvent.click(screen.getByRole("button", { name: "adiar comprar leite 7 dias" }));
  });
  expect(calls.filter((c) => c.cmd === "task_move_day").at(-1)?.args).toEqual({ id: "t1", day: "2026-09-16" });
  expect(await screen.findByText('tarefa "comprar leite" adiada para 16/09')).toBeTruthy();

  calls.length = 0;
  await act(async () => {
    fireEvent.change(screen.getByLabelText("mover comprar leite para outro dia"), { target: { value: "2026-09-25" } });
  });
  expect(calls.filter((c) => c.cmd === "task_move_day").map((c) => c.args)).toEqual([
    { id: "t1", day: "2026-09-25" },
  ]);
});

test("the list menu defers only the day's open tasks and undo restores each day", async () => {
  list = [
    mk("t1", "aberta"),
    mk("t2", "feita", { done: true }),
    mk("t3", "recorrente", { repetir: { tipo: "diaria" } }),
    mk("t4", "outra aberta", { day: "2026-09-08" }),
  ];
  await mount();
  await act(async () => {
    fireEvent.click(screen.getByRole("button", { name: "ações da lista" }));
  });
  await act(async () => {
    fireEvent.click(screen.getByRole("menuitem", { name: "adiar pendências para amanhã" }));
  });
  expect(calls.filter((c) => c.cmd === "task_move_day").map((c) => c.args)).toEqual([
    { id: "t1", day: "2026-09-10" },
    { id: "t4", day: "2026-09-10" },
  ]);
  expect(await screen.findByText("2 tarefas adiadas para amanhã")).toBeTruthy();

  calls.length = 0;
  await act(async () => {
    fireEvent.click(screen.getByRole("button", { name: "desfazer" }));
  });
  expect(calls.filter((c) => c.cmd === "task_move_day").map((c) => c.args)).toEqual([
    { id: "t1", day: "2026-09-09" },
    { id: "t4", day: "2026-09-08" },
  ]);
});

test("recurring tasks do not offer deferral, and a failed move exposes the error", async () => {
  list = [mk("t1", "estudar", { repetir: { tipo: "diaria" } })];
  await mount();
  await openDetails("estudar");
  expect(screen.queryByRole("group", { name: "adiar estudar" })).toBeNull();
  expect(screen.queryByLabelText("mover estudar para outro dia")).toBeNull();

  fireEvent.click(screen.getByRole("button", { name: "ações da lista" }));
  expect(screen.queryByRole("menuitem", { name: "adiar pendências para amanhã" })).toBeNull();

  list = [mk("t1", "comprar leite")];
  await cleanup();
  await mount();
  moveFails = "falhou ao mover";
  await openDetails("comprar leite");
  await act(async () => {
    fireEvent.click(screen.getByRole("button", { name: "adiar comprar leite 1 dia" }));
  });
  expect(errors).toEqual(["falhou ao mover"]);
});
