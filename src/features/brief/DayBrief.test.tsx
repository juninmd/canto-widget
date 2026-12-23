import { afterEach, beforeEach, expect, mock, test } from "bun:test";
import { act } from "react";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";

let calls: [string, unknown][] = [];
let replies: Record<string, () => Promise<unknown>> = {};
const task = (id: string, extra = {}) => ({ id, title: `tarefa ${id}`, done: false, day: "2026-12-14", created_at: 0, updated_at: 0, ...extra });

mock.module("@tauri-apps/api/core", () => ({
  invoke: (cmd: string, args: unknown) => {
    calls.push([cmd, args]);
    return (replies[cmd] ?? (() => Promise.reject(new Error("not connected"))))();
  },
}));

const { default: DayBrief } = await import("./DayBrief");
const { clearBriefCache } = await import("./useBrief");

const at = (h: number, m = 0) => new Date(2026, 11, 14, h, m).toISOString();
const meeting = (id: string, h: number, extra = {}) => ({ id, title: `reunião ${id}`, start: at(h), end: at(h + 1), all_day: false, location: "", meet: "", link: "", ...extra });
const NOW = new Date(2026, 11, 14, 8, 32);

beforeEach(() => {
  calls = [];
  localStorage.clear();
  clearBriefCache();
  replies = { tasks_for_day: () => Promise.resolve([]) };
});
afterEach(cleanup);

async function mount(agenda: unknown[] = [], onError: (m: string) => void = () => {}) {
  render(<DayBrief day="2026-12-14" agenda={agenda as never} now={NOW} onError={onError} onChanged={() => {}} />);
  for (let i = 0; i < 4; i++) await act(async () => {});
}

test("a source that is not connected leaves its block out instead of showing zeros or errors", async () => {
  replies.tasks_for_day = () => Promise.resolve([task("a")]);
  await mount([meeting("m1", 10)]);
  expect(screen.getByText("Agenda")).toBeTruthy();
  expect(screen.getByText("Tarefas")).toBeTruthy();
  for (const gone of ["Caixa de entrada", "Código", "Clima", "Mercado"]) expect(screen.queryByText(gone) === null, gone).toBe(true);
  expect(screen.queryByRole("alert") === null).toBe(true);
});

test("the lead sentence counts meetings and their total time", async () => {
  await mount([meeting("m1", 10), meeting("m2", 14)]);
  expect(screen.getByText(/2 reuniões \(2h\)/)).toBeTruthy();
});

test("an empty day says so instead of leaving a blank screen", async () => {
  await mount([]);
  expect(screen.getByText("Dia livre: sem reuniões nem pendências.")).toBeTruthy();
  expect(screen.getByText("Nada com hora marcada hoje.")).toBeTruthy();
});

test("the agenda block shows the meeting under way and the next one, not the whole day, and the link joins", async () => {
  replies.open_link = () => Promise.resolve();
  await mount([meeting("m0", 8, { meet: "https://meet.example/now" }), meeting("m1", 10), meeting("m2", 14), meeting("m3", 16)]);
  expect(screen.getByText("reunião m0")).toBeTruthy();
  expect(screen.getByText("termina em 28 min")).toBeTruthy();
  expect(screen.getByText("reunião m1")).toBeTruthy();
  expect(screen.getByText("em 1h28")).toBeTruthy();
  expect(screen.queryByText("reunião m2") === null).toBe(true);
  expect(screen.getByText("mais 2 reuniões depois, na aba Agenda")).toBeTruthy();
  expect(screen.queryByRole("group", { name: "Linha do tempo do dia" }) === null).toBe(true);
  await act(async () => {
    fireEvent.click(screen.getByRole("button", { name: "entrar na reunião: reunião m0" }));
  });
  expect(calls.find(([c]) => c === "open_link")?.[1]).toEqual({ url: "https://meet.example/now" });
});

test("ticking a task saves it, and a refusal puts it back and tells the user", async () => {
  replies.tasks_for_day = () => Promise.resolve([task("a")]);
  const errors: string[] = [];
  await mount([], (m) => errors.push(m));
  const box = screen.getByLabelText("tarefa a") as HTMLInputElement;
  await act(async () => {
    fireEvent.click(box);
  });
  expect(errors.length).toBe(1);
  expect((screen.getByLabelText("tarefa a") as HTMLInputElement).checked).toBe(false);
  replies.task_toggle = () => Promise.resolve();
  await act(async () => {
    fireEvent.click(screen.getByLabelText("tarefa a"));
  });
  expect((screen.getByLabelText("tarefa a") as HTMLInputElement).checked).toBe(true);
});

test("yesterday's recap and the unread mail appear only when they have something to say", async () => {
  replies.tasks_for_day = () => Promise.resolve([task("a", { done: true, tracked_secs: 3600 })]);
  replies.gmail_summary = () => Promise.resolve({ unread: 3, important: [] });
  await mount();
  expect(screen.getByText("Ontem")).toBeTruthy();
  expect(screen.getByText("Caixa de entrada")).toBeTruthy();
});

test("open tasks alone are enough for the day not to be called free", async () => {
  replies.tasks_for_day = () => Promise.resolve([task("a"), task("b")]);
  await mount([]);
  expect(screen.getByText("2 tarefas abertas")).toBeTruthy();
  expect(screen.queryByText(/Dia livre/) === null).toBe(true);
});
