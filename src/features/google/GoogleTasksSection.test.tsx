import { afterEach, beforeEach, expect, mock, test } from "bun:test";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import type { GTask } from "../../lib/api";

type Call = { cmd: string; args: Record<string, unknown> };
const calls: Call[] = [];
const LONG = "Linha um\nLinha dois com bastante detalhe ".repeat(20);
let listed: GTask[] | string;

mock.module("@tauri-apps/api/core", () => ({
  invoke: (cmd: string, args: Record<string, unknown> = {}) => {
    calls.push({ cmd, args });
    if (cmd === "gtasks_list") return typeof listed === "string" ? Promise.reject(listed) : Promise.resolve(listed);
    if (cmd === "gtasks_add") return Promise.resolve({ id: "n1", title: args.title, due: "", notes: args.notes ?? "" });
    if (cmd === "gtasks_update") return Promise.resolve({ id: args.id, title: args.title, due: "", notes: args.notes });
    return Promise.resolve(null);
  },
}));

const { default: GoogleTasksSection } = await import("./GoogleTasksSection");

beforeEach(() => {
  calls.length = 0;
  listed = [
    { id: "a", title: "Renovar seguro do carro", due: "2026-10-20", notes: "" },
    { id: "b", title: "Comprar presente da Lia", due: "", notes: LONG },
  ];
});
afterEach(() => {
  cleanup();
  localStorage.clear();
});

test("open Google tasks show under the day's, a past due day stands out, and one can be checked off", async () => {
  render(<GoogleTasksSection today="2026-10-21" onError={() => {}} />);
  expect(await screen.findByText("Renovar seguro do carro")).toBeTruthy();
  expect(screen.getByText("20/10").className).toContain("text-danger");
  fireEvent.click(screen.getByRole("button", { name: "concluir Comprar presente da Lia" }));
  await waitFor(() => expect(screen.queryByText("Comprar presente da Lia") === null).toBe(true));
  expect(calls).toContainEqual({ cmd: "gtasks_complete", args: { id: "b" } });
});

test("the capture adds straight to Google Tasks", async () => {
  render(<GoogleTasksSection today="2026-10-21" onError={() => {}} />);
  const input = await screen.findByLabelText("adicionar no Google Tarefas…");
  fireEvent.change(input, { target: { value: "  Enviar proposta  " } });
  fireEvent.submit(input);
  expect(await screen.findByText("Enviar proposta")).toBeTruthy();
  expect(calls).toContainEqual({ cmd: "gtasks_add", args: { title: "Enviar proposta" } });
});

test("checking a task off from the keyboard moves focus to the next one", async () => {
  render(<GoogleTasksSection today="2026-10-21" onError={() => {}} />);
  const first = await screen.findByRole("button", { name: "concluir Renovar seguro do carro" });
  first.focus();
  fireEvent.click(first);
  await waitFor(() => expect(screen.queryByText("Renovar seguro do carro") === null).toBe(true));
  expect(document.activeElement === screen.getByRole("button", { name: "concluir Comprar presente da Lia" })).toBe(true);
});

test("the capture keeps focus while it saves, so the next task can be typed right away", async () => {
  render(<GoogleTasksSection today="2026-10-21" onError={() => {}} />);
  const input = (await screen.findByLabelText("adicionar no Google Tarefas…")) as HTMLInputElement;
  input.focus();
  fireEvent.change(input, { target: { value: "Enviar proposta" } });
  fireEvent.submit(input);
  expect(input.disabled).toBe(false);
  expect(await screen.findByText("Enviar proposta")).toBeTruthy();
  expect(document.activeElement === input).toBe(true);
});

test("without a Google login the section stays out of the Tasks tab, silently", async () => {
  listed = "entre com o Google para ver a agenda";
  const errors: string[] = [];
  render(<GoogleTasksSection today="2026-10-21" onError={(m) => errors.push(m)} />);
  await waitFor(() => expect(calls).toHaveLength(1));
  expect(screen.queryByText("Google Tarefas")).toBeNull();
  expect(errors).toEqual([]);
});

test("the section folds to its header and remembers it", async () => {
  localStorage.removeItem("canto.gtasksOpen");
  render(<GoogleTasksSection today="2026-10-21" onError={() => {}} />);
  fireEvent.click(await screen.findByRole("button", { name: /Google Tarefas · 2/ }));
  expect(screen.queryByText("Renovar seguro do carro")).toBeNull();
  expect(localStorage.getItem("canto.gtasksOpen")).toBe("0");
  cleanup();
  render(<GoogleTasksSection today="2026-10-21" onError={() => {}} />);
  expect(await screen.findByRole("button", { name: /Google Tarefas · 2/ })).toBeTruthy();
  expect(screen.queryByText("Renovar seguro do carro")).toBeNull();
  localStorage.removeItem("canto.gtasksOpen");
});

test("the notes open in full in the list and are always whole in the grid, and the view is remembered", async () => {
  localStorage.removeItem("canto.view.gtasks");
  render(<GoogleTasksSection today="2026-10-21" onError={() => {}} />);
  const row = await screen.findByRole("button", { name: "ver texto completo de Comprar presente da Lia" });
  expect(row.getAttribute("aria-expanded")).toBe("false");
  expect(document.querySelector("[data-gtask-notes]") === null).toBe(true);
  fireEvent.click(row);
  expect(document.querySelector("[data-gtask-notes]")?.textContent).toBe(LONG);
  fireEvent.click(screen.getByRole("button", { name: "recolher Comprar presente da Lia" }));
  expect(document.querySelector("[data-gtask-notes]") === null).toBe(true);

  fireEvent.click(screen.getByRole("button", { name: "grade" }));
  expect(localStorage.getItem("canto.view.gtasks")).toBe("grid");
  expect(document.querySelector("[data-gtask-notes]")?.textContent).toBe(LONG);
  fireEvent.click(screen.getByRole("button", { name: "concluir Comprar presente da Lia" }));
  await waitFor(() => expect(document.querySelector("[data-gtask-notes]") === null).toBe(true));
  expect(calls).toContainEqual({ cmd: "gtasks_complete", args: { id: "b" } });
  cleanup();
  render(<GoogleTasksSection today="2026-10-21" onError={() => {}} />);
  expect((await screen.findByRole("button", { name: "grade" })).getAttribute("aria-pressed")).toBe("true");
  localStorage.removeItem("canto.view.gtasks");
});

test("a task is created with notes, and its title and notes can be edited in place", async () => {
  render(<GoogleTasksSection today="2026-10-21" onError={() => {}} />);
  fireEvent.click(await screen.findByRole("button", { name: "+ notas" }));
  fireEvent.change(screen.getByLabelText("notas"), { target: { value: "  linha 1\nlinha 2  " } });
  const input = screen.getByLabelText("adicionar no Google Tarefas…");
  fireEvent.change(input, { target: { value: "Enviar proposta" } });
  fireEvent.submit(input);
  expect(await screen.findByText("Enviar proposta")).toBeTruthy();
  expect(calls).toContainEqual({ cmd: "gtasks_add", args: { title: "Enviar proposta", notes: "linha 1\nlinha 2" } });

  fireEvent.click(screen.getByRole("button", { name: "editar Renovar seguro do carro" }));
  const title = screen.getByLabelText("título da tarefa");
  fireEvent.change(title, { target: { value: "  " } });
  expect((screen.getByRole("button", { name: "salvar" }) as HTMLButtonElement).disabled).toBe(true);
  fireEvent.change(title, { target: { value: "Renovar o seguro" } });
  fireEvent.change(screen.getAllByLabelText("notas").at(-1)!, { target: { value: "cotar de novo" } });
  fireEvent.click(screen.getByRole("button", { name: "salvar" }));
  expect(await screen.findByText("Renovar o seguro")).toBeTruthy();
  expect(calls).toContainEqual({ cmd: "gtasks_update", args: { id: "a", title: "Renovar o seguro", notes: "cotar de novo" } });
  expect(screen.queryByLabelText("título da tarefa") === null).toBe(true);
});

test("Escape leaves the editor without saving", async () => {
  render(<GoogleTasksSection today="2026-10-21" onError={() => {}} />);
  fireEvent.click(await screen.findByRole("button", { name: "editar Renovar seguro do carro" }));
  fireEvent.keyDown(screen.getByLabelText("título da tarefa"), { key: "Escape" });
  expect(screen.queryByLabelText("título da tarefa") === null).toBe(true);
  expect(calls.some((c) => c.cmd === "gtasks_update")).toBe(false);
});
