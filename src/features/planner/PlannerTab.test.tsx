import { afterEach, beforeEach, expect, mock, test } from "bun:test";
import { act } from "react";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";

type Call = { cmd: string; args?: Record<string, unknown> };
type MockTask = { id: string; title: string; done: boolean; day: string; created_at: number; updated_at: number; order?: number };
type MockEvent = { id: string; title: string; start: string; end: string; all_day: boolean; location: string; meet: string; link: string };

const calls: Call[] = [];
let fixtures: MockTask[] = [];
let events: MockEvent[] = [];
let failNext = "";
let hold: Promise<void> | null = null;

const iso = (y: number, m: number, d: number, h = 0, min = 0) => new Date(y, m - 1, d, h, min).toISOString();

mock.module("@tauri-apps/api/core", () => ({
  invoke: async (cmd: string, args: Record<string, unknown> = {}) => {
    calls.push({ cmd, args });
    if (cmd === failNext) {
      failNext = "";
      throw "sem resposta do cofre";
    }
    if (hold && cmd === "tasks_range") await hold;
    if (cmd === "tasks_range") {
      const from = String(args.fromDay);
      const to = String(args.toDay);
      const [y, m, d] = from.split("-").map(Number);
      const out: { day: string; tasks: MockTask[] }[] = [];
      for (let i = 0; i < 31; i++) {
        const dt = new Date(y, m - 1, d + i);
        const p = (n: number) => String(n).padStart(2, "0");
        const day = `${dt.getFullYear()}-${p(dt.getMonth() + 1)}-${p(dt.getDate())}`;
        out.push({ day, tasks: fixtures.filter((t) => t.day === day) });
        if (day >= to) break;
      }
      return out;
    }
    if (cmd === "report_agenda") return events;
    if (cmd === "task_add") {
      const task: MockTask = {
        id: `new-${fixtures.length + 1}`,
        title: String(args.title),
        done: false,
        day: String(args.day),
        created_at: 1,
        updated_at: 1,
      };
      fixtures.push(task);
      return task;
    }
    if (cmd === "task_move_day") {
      fixtures = fixtures.map((t) => (t.id === args.id ? { ...t, day: String(args.day) } : t));
      return null;
    }
    if (cmd === "item_delete") return "chave-1";
    return null;
  },
}));

const { default: PlannerTab } = await import("./PlannerTab");
const { ToastProvider } = await import("../../lib/toast");

const task = (id: string, title: string, day: string, done = false): MockTask => ({
  id,
  title,
  done,
  day,
  created_at: 1,
  updated_at: 1,
});

let copied: string[] = [];
let errors: string[] = [];

beforeEach(() => {
  calls.length = 0;
  errors = [];
  copied = [];
  failNext = "";
  hold = null;
  fixtures = [
    task("t1", "Revisar o PR do filtro de relatórios", "2026-09-24"),
    task("t2", "Responder o time sobre a estimativa", "2026-09-24", true),
    task("t3", "Preparar a demo de quinta", "2026-09-22"),
    task("t4", "Enviar relatório semanal", "2026-09-25"),
  ];
  events = [
    {
      id: "e1",
      title: "Revisão de PRs",
      start: iso(2026, 9, 24, 11, 0),
      end: iso(2026, 9, 24, 11, 45),
      all_day: false,
      location: "",
      meet: "",
      link: "",
    },
    {
      id: "e2",
      title: "Daily do time",
      start: iso(2026, 9, 22, 9, 30),
      end: iso(2026, 9, 22, 9, 45),
      all_day: false,
      location: "",
      meet: "",
      link: "",
    },
  ];
  Object.defineProperty(navigator, "clipboard", {
    configurable: true,
    value: { writeText: (text: string) => (copied.push(text), Promise.resolve()) },
  });
});
afterEach(cleanup);

async function mount() {
  render(
    <ToastProvider>
      <PlannerTab today="2026-09-24" agenda={[]} onError={(m) => errors.push(m)} />
    </ToastProvider>,
  );
  await act(async () => {
    await Promise.resolve();
  });
}

test("shows the week strip with counts and event markers, then the selected day's rows and events", async () => {
  let release!: () => void;
  hold = new Promise<void>((resolve) => (release = resolve));
  render(
    <ToastProvider>
      <PlannerTab today="2026-09-24" agenda={[]} onError={(m) => errors.push(m)} />
    </ToastProvider>,
  );
  expect(screen.getByText("carregando a semana")).toBeTruthy();
  await act(async () => release());
  await waitFor(() => expect(screen.getByText("Revisar o PR do filtro de relatórios")).toBeTruthy());

  expect(calls.find((c) => c.cmd === "tasks_range")?.args).toEqual({ fromDay: "2026-09-21", toDay: "2026-09-27" });
  const days = [...document.querySelectorAll<HTMLElement>("[data-planner-day]")];
  expect(days.map((d) => d.dataset.plannerDay)).toEqual([
    "2026-09-21", "2026-09-22", "2026-09-23", "2026-09-24", "2026-09-25", "2026-09-26", "2026-09-27",
  ]);
  const selected = document.querySelector<HTMLElement>('[data-planner-day="2026-09-24"]')!;
  expect(selected.getAttribute("aria-pressed")).toBe("true");
  expect(selected.dataset.plannerTotal).toBe("2");
  expect(selected.dataset.plannerOpen).toBe("1");
  expect(selected.dataset.plannerEvents).toBe("1");
  expect(document.querySelector<HTMLElement>('[data-planner-day="2026-09-22"]')?.dataset.plannerEvents).toBe("1");

  expect(screen.getByText(/tarefas de .*24/)).toBeTruthy();
  expect(screen.getByRole("list", { name: "eventos do dia" }).textContent).toContain("Revisão de PRs");
  expect(screen.getByText("Revisar o PR do filtro de relatórios")).toBeTruthy();
  expect(screen.getByText("Responder o time sobre a estimativa")).toBeTruthy();
});

test("quick add creates directly on the selected day without requiring a date token", async () => {
  await mount();
  await waitFor(() => expect(screen.getByText("Revisar o PR do filtro de relatórios")).toBeTruthy());
  const field = screen.getByPlaceholderText(/nova tarefa/) as HTMLInputElement;
  await act(async () => {
    fireEvent.change(field, { target: { value: "Comprar pão" } });
    fireEvent.submit(field.closest("form")!);
  });
  expect(calls.find((c) => c.cmd === "task_add")?.args).toEqual({ title: "Comprar pão", day: "2026-09-24" });
  await waitFor(() => expect(screen.getByText("Comprar pão")).toBeTruthy());
});

test("selecting another day shows its rows and the details action moves the task via task_move_day", async () => {
  await mount();
  await waitFor(() => expect(screen.getByText("Revisar o PR do filtro de relatórios")).toBeTruthy());
  fireEvent.click(document.querySelector<HTMLElement>('[data-planner-day="2026-09-22"]')!);
  await waitFor(() => expect(screen.getByText("Preparar a demo de quinta")).toBeTruthy());
  expect(screen.getByText(/tarefas de .*22/)).toBeTruthy();

  fireEvent.click(screen.getByRole("button", { name: "horário, repetição, prioridade e PR de Preparar a demo de quinta" }));
  const move = screen.getByLabelText("mover Preparar a demo de quinta para outro dia") as HTMLInputElement;
  await act(async () => {
    fireEvent.change(move, { target: { value: "2026-09-25" } });
  });
  await waitFor(() =>
    expect(calls.filter((c) => c.cmd === "task_move_day").map((c) => c.args)).toEqual([{ id: "t3", day: "2026-09-25" }]),
  );
});

test("week navigation loads the next week, keeps the weekday and today brings the strip back", async () => {
  await mount();
  await waitFor(() => expect(screen.getByText("Revisar o PR do filtro de relatórios")).toBeTruthy());
  fireEvent.click(screen.getByRole("button", { name: "próxima semana" }));
  await waitFor(() =>
    expect(
      calls.filter((c) => c.cmd === "tasks_range").map((c) => c.args),
    ).toContainEqual({ fromDay: "2026-09-28", toDay: "2026-10-04" }),
  );
  await waitFor(() => expect(document.querySelector<HTMLElement>('[data-planner-day="2026-10-01"]')?.getAttribute("aria-pressed")).toBe("true"));

  fireEvent.click(screen.getByRole("button", { name: "hoje" }));
  await waitFor(() => expect(document.querySelector<HTMLElement>('[data-planner-day="2026-09-24"]')?.getAttribute("aria-pressed")).toBe("true"));
  expect(calls.filter((c) => c.cmd === "tasks_range").at(-1)?.args).toEqual({ fromDay: "2026-09-21", toDay: "2026-09-27" });
});

test("copy summary puts the selected day's tasks and events on the clipboard", async () => {
  await mount();
  await waitFor(() => expect(screen.getByText("Revisar o PR do filtro de relatórios")).toBeTruthy());
  await act(async () => {
    fireEvent.click(screen.getByRole("button", { name: "copiar resumo" }));
  });
  expect(copied).toHaveLength(1);
  expect(copied[0]).toContain("Revisar o PR do filtro de relatórios");
  expect(copied[0]).toContain("Revisão de PRs");
  expect(screen.getByRole("button", { name: "copiado!" })).toBeTruthy();
});

test("an empty day has its empty state and a load failure offers retry", async () => {
  failNext = "tasks_range";
  await mount();
  await waitFor(() => expect(screen.getByText("sem resposta do cofre")).toBeTruthy());
  expect(errors).toEqual([]);

  await act(async () => {
    fireEvent.click(screen.getByRole("button", { name: "tentar de novo" }));
  });
  await waitFor(() => expect(screen.getByText("Revisar o PR do filtro de relatórios")).toBeTruthy());
  expect(screen.queryByText("sem resposta do cofre")).toBeNull();

  fireEvent.click(document.querySelector<HTMLElement>('[data-planner-day="2026-09-26"]')!);
  await waitFor(() => expect(screen.getByText("Nenhuma tarefa neste dia")).toBeTruthy());
  expect(screen.getByText("Escreva acima para adicionar direto no dia selecionado.")).toBeTruthy();
});
