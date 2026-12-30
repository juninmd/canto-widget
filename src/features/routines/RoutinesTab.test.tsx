import { afterEach, beforeEach, expect, mock, test } from "bun:test";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import type { Routine } from "../../lib/api";

type Args = Record<string, unknown>;
const calls: { cmd: string; args: Args }[] = [];
let list: Routine[] = [];
let answer: (cmd: string) => unknown = () => null;

mock.module("@tauri-apps/api/core", () => ({
  invoke: async (cmd: string, args: Args = {}) => {
    calls.push({ cmd, args });
    const out = answer(cmd);
    if (out instanceof Error) throw out.message;
    return cmd === "routines_list" ? list : out;
  },
}));

const { default: RoutinesTab } = await import("./RoutinesTab");

const TODAY = "2026-12-24";
const sent = (cmd: string) => calls.filter((c) => c.cmd === cmd).map((c) => c.args);

function routine(extra: Partial<Routine> = {}): Routine {
  const steps = [{ id: "a", title: "Abrir os PRs", done: false }, { id: "b", title: "Escolher prioridades", done: false }];
  return {
    series: "r1", title: "Começar o dia", time: "08:30", repeat: { tipo: "dias_uteis" }, extended_repeat: null, steps, estimate_min: null, paused: false,
    today: { id: "r1-hoje", title: "Começar o dia", done: false, day: TODAY, created_at: 1, updated_at: 1, subtasks: steps },
    next_day: "2026-12-25", streak: 3, best: 9, history: [{ day: TODAY, state: "open" }],
    actions: { a: { kind: "page", url: "https://github.com/pulls" } }, auto: false, late: false, last_run: null, ...extra,
  };
}

const errors: string[] = [];
const open = () => render(<RoutinesTab today={TODAY} onError={(m) => errors.push(m)} />);

beforeEach(() => {
  calls.length = 0;
  errors.length = 0;
  list = [routine()];
  answer = () => null;
});
afterEach(cleanup);

test("Rodar runs the whole routine, a node with an action runs only it, and a step by hand is checked", async () => {
  open();
  fireEvent.click(await screen.findByRole("button", { name: "Rodar" }));
  await waitFor(() => expect(sent("routine_run")).toEqual([{ today: TODAY, series: "r1", step: null }]));
  fireEvent.click(await screen.findByRole("button", { name: "rodar o passo Abrir os PRs" }));
  await waitFor(() => expect(sent("routine_run")[1]).toEqual({ today: TODAY, series: "r1", step: "a" }));
  await waitFor(() => expect((screen.getByRole("button", { name: "marcar Escolher prioridades como feito" }) as HTMLButtonElement).disabled).toBe(false));
  fireEvent.click(screen.getByRole("button", { name: "marcar Escolher prioridades como feito" }));
  await waitFor(() => expect(sent("routine_change")).toEqual([{ today: TODAY, change: { kind: "check", id: "r1-hoje", step: "b", done: true } }]));
});

test("a step that failed shows why, and one whose time passed says it will not run late", async () => {
  list = [routine({ late: true, last_run: { at: Date.now(), auto: true, results: [{ step: "a", ok: false, detail: "HTTP 503" }] } })];
  open();
  const why = await screen.findByText("HTTP 503");
  expect(why.closest("li")!.dataset.failed).toBe("true");
  expect(screen.getByText(/O horário das 08:30 passou/)).toBeTruthy();
});

test("running a finished step again and failing keeps the check but says the failure in red", async () => {
  const steps = [{ id: "a", title: "Abrir os PRs", done: true }];
  const today = { ...routine().today!, done: true, subtasks: steps };
  list = [routine({ steps, today, last_run: { at: Date.now(), auto: false, results: [{ step: "a", ok: false, detail: "HTTP 503" }] } })];
  open();
  const why = await screen.findByText("HTTP 503");
  expect(why.className).toContain("text-danger");
  expect(why.closest("li")!.dataset.done).toBe("true");
});

test("yesterday's failure says nothing about a step still open today", async () => {
  list = [routine({ last_run: { at: Date.now() - 86_400_000, auto: true, results: [{ step: "a", ok: false, detail: "HTTP 503" }] } })];
  open();
  const step = (await screen.findByText("Abrir os PRs")).closest("li")!;
  expect(step.dataset.failed).toBeUndefined();
  expect(step.textContent).toContain("github.com/pulls");
});

test("what was typed while the program dialog was open is still there when it answers", async () => {
  let choose = (_: string) => {};
  answer = (cmd) => (cmd === "routine_pick_program" ? new Promise<string>((done) => { choose = done; }) : null);
  open();
  fireEvent.click(await screen.findByRole("button", { name: "editar" }));
  fireEvent.click(screen.getByRole("button", { name: "Abrir programa" }));
  fireEvent.click(screen.getByRole("button", { name: "escolher programa" }));
  fireEvent.change(screen.getByLabelText("endereço do passo 1"), { target: { value: "github.com/issues" } });
  await waitFor(() => expect(sent("routine_pick_program")).toHaveLength(1));
  choose("/opt/slack");
  await screen.findByRole("button", { name: "slack" });
  expect((screen.getByLabelText("endereço do passo 1") as HTMLInputElement).value).toBe("github.com/issues");
});

test("a new routine asks for what is missing, then saves the page with the days and the time", async () => {
  list = [];
  open();
  fireEvent.click(await screen.findByRole("button", { name: "Nova rotina" }));
  fireEvent.click(screen.getByRole("button", { name: "Salvar" }));
  expect(screen.getByRole("alert").textContent).toBe("Dê um nome à rotina.");
  fireEvent.change(screen.getByLabelText("nome da rotina"), { target: { value: "Deploy" } });
  fireEvent.click(screen.getByRole("button", { name: "Abrir página" }));
  fireEvent.change(screen.getByLabelText("endereço do passo 1"), { target: { value: "github.com" } });
  fireEvent.change(screen.getByLabelText("Horário"), { target: { value: "09:00" } });
  fireEvent.click(screen.getByRole("button", { name: "Salvar" }));
  await waitFor(() => expect(sent("routine_change")).toHaveLength(1));
  expect(sent("routine_change")[0].change).toEqual({
    kind: "save", series: null, auto: true,
    draft: { title: "Deploy", time: "09:00", repeat: { tipo: "dias_uteis" }, extended_repeat: null, steps: [{ id: null, title: "Abrir github.com", action: { kind: "page", url: "github.com" } }] },
  });
  await screen.findByRole("button", { name: "Nova rotina" });
});

test("a save Rust refuses keeps the form open with what was typed", async () => {
  open();
  fireEvent.click(await screen.findByRole("button", { name: "editar" }));
  fireEvent.change(screen.getByLabelText("nome da rotina"), { target: { value: "Outro nome" } });
  answer = (cmd) => (cmd === "routine_change" ? new Error("link não suportado") : null);
  fireEvent.click(screen.getByRole("button", { name: "Salvar" }));
  await waitFor(() => expect(errors).toEqual(["link não suportado"]));
  expect((screen.getByLabelText("nome da rotina") as HTMLInputElement).value).toBe("Outro nome");
});

test("the program comes from the system's dialog, and moving a step changes the order saved", async () => {
  answer = (cmd) => (cmd === "routine_pick_program" ? "C:\\Programas\\Slack.exe" : null);
  open();
  fireEvent.click(await screen.findByRole("button", { name: "editar" }));
  fireEvent.click(screen.getByRole("button", { name: "Abrir programa" }));
  fireEvent.click(screen.getByRole("button", { name: "escolher programa" }));
  await screen.findByRole("button", { name: "Slack" });
  fireEvent.click(screen.getByRole("button", { name: "subir o passo 3" }));
  fireEvent.click(screen.getByRole("button", { name: "Salvar" }));
  await waitFor(() => expect(sent("routine_change")).toHaveLength(1));
  const change = sent("routine_change")[0].change as { draft: { steps: { title: string; action: unknown }[] } };
  expect(change.draft.steps.map((s) => s.title)).toEqual(["Abrir os PRs", "Abrir Slack", "Escolher prioridades"]);
  expect(change.draft.steps[1].action).toEqual({ kind: "program", path: "C:\\Programas\\Slack.exe", args: "" });
});

test("pausing asks nothing, deleting asks first", async () => {
  open();
  fireEvent.click(await screen.findByRole("button", { name: "pausar" }));
  await waitFor(() => expect(sent("routine_change").map((c) => c.change)).toEqual([{ kind: "pause", series: "r1", paused: true }]));
  fireEvent.click(screen.getByRole("button", { name: "excluir" }));
  expect(sent("routine_change")).toHaveLength(1);
  const yes = screen.getAllByRole("button", { name: "excluir" });
  fireEvent.click(yes[yes.length - 1]);
  await waitFor(() => expect(sent("routine_change")[1].change).toEqual({ kind: "end", series: "r1" }));
});

test("a list that fails to load says so and tries again", async () => {
  answer = (cmd) => (cmd === "routines_list" ? new Error("cofre trancado") : null);
  open();
  await screen.findByText(/cofre trancado/);
  answer = () => null;
  fireEvent.click(screen.getByRole("button", { name: /tentar/ }));
  await screen.findByText("Começar o dia");
});

test("initialItem expands the exact routine, highlights it, and a new seq reopens it after a collapse", async () => {
  list = [
    routine(),
    routine({ series: "r2", title: "Encerrar o expediente", today: { id: "r2-hoje", title: "Encerrar o expediente", done: false, day: TODAY, created_at: 1, updated_at: 1, subtasks: [] } }),
  ];
  const { rerender } = render(<RoutinesTab today={TODAY} onError={() => {}} initialItem="r2" querySeq={4} />);
  const second = await waitFor(() => {
    const found = document.querySelector('[data-routine-id="r2"]');
    if (!found || found.getAttribute("data-highlighted") !== "true") throw new Error("rotina ainda não aberta");
    return found;
  });
  const toggle = () => document.querySelector('[data-routine-id="r2"] button[aria-expanded]');
  expect(second.querySelector("button[aria-expanded]")?.getAttribute("aria-expanded")).toBe("true");
  expect(document.querySelector('[data-routine-id="r1"]')?.getAttribute("data-highlighted")).toBeNull();
  fireEvent.click(toggle()!);
  expect(toggle()?.getAttribute("aria-expanded")).toBe("false");
  rerender(<RoutinesTab today={TODAY} onError={() => {}} initialItem="r2" querySeq={5} />);
  await waitFor(() => expect(toggle()?.getAttribute("aria-expanded")).toBe("true"));
  rerender(<RoutinesTab today={TODAY} onError={() => {}} initialItem="r1" querySeq={6} />);
  await waitFor(() => expect(document.querySelector('[data-routine-id="r1"]')?.getAttribute("data-highlighted")).toBe("true"));
  expect(toggle()?.getAttribute("aria-expanded")).toBe("false");
});
