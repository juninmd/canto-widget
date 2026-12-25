import { afterEach, beforeEach, expect, mock, test } from "bun:test";
import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import type { GTask } from "../../lib/api";
import { requestRefresh } from "../../lib/refreshEvent";
import { ToastProvider } from "../../lib/toast";

const calls: string[] = [];
let listed: GTask[] | string;

mock.module("@tauri-apps/api/core", () => ({
  invoke: (cmd: string) => {
    calls.push(cmd);
    if (cmd === "gtasks_list") return typeof listed === "string" ? Promise.reject(listed) : Promise.resolve(listed);
    if (cmd === "tasks_for_day") return Promise.resolve([]);
    return Promise.resolve(null);
  },
}));

const { default: GoogleTasksTab } = await import("./GoogleTasksTab");
const { default: TasksTab } = await import("../tasks/TasksTab");

const CAR = { id: "a", title: "Renovar seguro do carro", due: "", notes: "" };
const LIST = "gtasks_list";

beforeEach(() => {
  calls.length = 0;
  listed = [CAR];
});
afterEach(() => {
  cleanup();
  localStorage.clear();
});

test("the tab shows the list even when the section was left folded in Tarefas", async () => {
  localStorage.setItem("canto.gtasksOpen", "0");
  render(<GoogleTasksTab today="2026-10-21" onError={() => {}} />);
  expect(await screen.findByText("Renovar seguro do carro")).toBeTruthy();
});

test("without a login the tab offers it, instead of staying blank like the section", async () => {
  listed = "entre com o Google para ver a agenda";
  render(<GoogleTasksTab today="2026-10-21" onError={() => {}} />);
  const connect = await screen.findByRole("button", { name: /Google/ });
  listed = [CAR];
  fireEvent.click(connect);
  expect(await screen.findByText("Renovar seguro do carro")).toBeTruthy();
});

test("a failed load says why and retries; a failed refresh keeps the list on screen", async () => {
  listed = "sem conexão";
  render(<GoogleTasksTab today="2026-10-21" onError={() => {}} />);
  expect((await screen.findByRole("alert")).textContent).toContain("sem conexão");
  listed = [CAR];
  fireEvent.click(screen.getByText("tentar de novo"));
  expect(await screen.findByText("Renovar seguro do carro")).toBeTruthy();
  expect(screen.queryByRole("alert") === null).toBe(true);
  listed = "sem conexão";
  act(() => requestRefresh("gtasks"));
  expect(await screen.findByRole("alert")).toBeTruthy();
  expect(screen.getByText("Renovar seguro do carro")).toBeTruthy();
});

test("with its own tab on, Tarefas neither shows nor fetches the Google list", async () => {
  const { rerender } = render(<TasksTab today="2026-10-21" googleTasks={false} onError={() => {}} />, { wrapper: ToastProvider });
  await waitFor(() => expect(calls).toContain("badge_set_tasks"));
  expect(calls).not.toContain(LIST);
  rerender(<TasksTab today="2026-10-21" googleTasks onError={() => {}} />);
  expect(await screen.findByText("Renovar seguro do carro")).toBeTruthy();
});
