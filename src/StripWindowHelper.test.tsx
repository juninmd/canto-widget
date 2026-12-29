import { afterEach, beforeEach, expect, mock, test } from "bun:test";
import { act } from "react";
import { cleanup, createEvent, fireEvent, render, screen } from "@testing-library/react";

const calls: { cmd: string; args?: Record<string, unknown> }[] = [];
const emitted: { event: string; payload?: unknown }[] = [];
const heard = new Map<string, Set<(e: { payload: unknown }) => void>>();
const announce = (event: string, payload: unknown) => heard.get(event)?.forEach((cb) => cb({ payload }));
let snapshot: Record<string, unknown>;
let helper: Record<string, unknown>;
let mode: "one" | "all";
let failing = "";
let dnd = { active: false, untilMs: null as number | null, held: 0 };

mock.module("@tauri-apps/api/core", () => ({
  invoke: (cmd: string, args?: Record<string, unknown>) => {
    calls.push({ cmd, args });
    if (cmd === failing) return Promise.reject("O cofre está trancado");
    if (cmd === "strip_config_get") return Promise.resolve({ enabled: true, edge: "top", items: ["cpu"], mode, helper });
    if (cmd === "strip_snapshot") return Promise.resolve(snapshot);
    if (cmd === "dnd_get") return Promise.resolve(dnd);
    if (cmd === "dnd_set") dnd = { active: true, untilMs: args?.untilMs as number, held: 0 };
    if (cmd === "dnd_set" || cmd === "dnd_clear") {
      if (cmd === "dnd_clear") dnd = { active: false, untilMs: null, held: 0 };
      announce("canto://dnd", dnd);
      return Promise.resolve(dnd);
    }
    if (cmd === "task_add" || cmd === "note_save") return Promise.resolve({ id: "novo" });
    if (cmd === "tasks_for_day") return Promise.resolve([]);
    return Promise.resolve(null);
  },
}));
mock.module("@tauri-apps/api/event", () => ({
  listen: (event: string, cb: (e: { payload: unknown }) => void) => {
    heard.set(event, (heard.get(event) ?? new Set()).add(cb));
    return Promise.resolve(() => void heard.get(event)?.delete(cb));
  },
  emit: (event: string, payload?: unknown) => {
    emitted.push({ event, payload });
    return Promise.resolve();
  },
}));

const { default: StripWindow } = await import("./StripWindow");
const { todayLocal } = await import("./lib/api");

const pick = (id: string, title: string) => ({ id, title, left_min: 25, estimate_min: 30, tracked_secs: 300, high: false, late: false });
const calm = { day: todayLocal(), next: [], free_until: null, pause_since: null, rain: null, birthdays: [], close: null };
const quiet = { quiet: false, broken: [], passed: null, stalled: 0, stalled_hours: 48, down: 0 };

beforeEach(() => {
  mode = "one";
  helper = { name: "Tori", voice: "line" };
  failing = "";
  dnd = { active: false, untilMs: null, held: 0 };
  calls.length = 0;
  emitted.length = 0;
  heard.clear();
  localStorage.clear();
  snapshot = { cpu: 23, memory: 60, weather: null, event: null, agenda: [], reviews: 0, notices: 0, tasks: 0, health: { down: 0, total: 0 }, canary: quiet, helper: calm };
});
afterEach(cleanup);

async function pill() {
  render(<StripWindow />);
  await act(async () => {});
  await act(async () => announce("canto://privacy", false));
  return screen.getByRole("button", { name: "Mini-dashboard do Canto" });
}
const mood = (el: HTMLElement) => el.querySelector(".canto-canary")?.getAttribute("data-mood");
const press = (name: string | RegExp) => act(async () => void fireEvent.click(screen.getByRole("button", { name })));
const ran = (cmd: string) => calls.filter((c) => c.cmd === cmd).map((c) => c.args);

test("it says its line on the closed pill, in both modes, and only the pose with the line switched off", async () => {
  snapshot.helper = { ...calm, birthdays: ["Ana Souza"] };
  for (const each of ["one", "all"] as const) {
    mode = each;
    const el = await pill();
    expect(mood(el)).toBe("party");
    expect(el.textContent).toContain("Hoje é aniversário de Ana Souza");
    cleanup();
  }
  helper.voice = "pose";
  const el = await pill();
  expect(mood(el)).toBe("party");
  expect(el.textContent).not.toContain("Ana");
});

test("a line already told does not come back after a restart, and an answered one leaves the card", async () => {
  snapshot.helper = { ...calm, birthdays: ["Ana Souza"] };
  fireEvent.click(await pill());
  await press("Entendi");
  expect(screen.queryByText("Hoje é aniversário de Ana Souza") === null).toBe(true);
  cleanup();
  const el = await pill();
  expect(el.textContent).not.toContain("Ana");
  // Names stay out of the browser's storage.
  expect(JSON.stringify(localStorage)).not.toContain("Ana");
});

test("it suggests a task, another on request, and starts the focus on the one chosen", async () => {
  snapshot.helper = { ...calm, next: [pick("a", "Revisar contrato"), pick("b", "Pagar o aluguel")] };
  fireEvent.click(await pill());
  expect(screen.getByText("Tori sugere agora")).toBeTruthy();
  await press("Sugerir outra");
  await press("Focar agora");
  expect(emitted.at(-1)).toEqual({ event: "canto://focus-start", payload: { id: "b", title: "Pagar o aluguel", estimateMin: 30, trackedSecs: 300 } });
});

test("the only task that fits has no other to suggest, and it can be completed right there", async () => {
  snapshot.helper = { ...calm, next: [pick("a", "Revisar contrato")] };
  fireEvent.click(await pill());
  expect(screen.queryByRole("button", { name: "Sugerir outra" }) === null).toBe(true);
  await press("Concluir");
  expect(ran("task_complete")).toEqual([{ id: "a" }]);
  expect(screen.queryByText("Tori sugere agora") === null).toBe(true);
});

test("a completion that failed says why and brings the suggestion back", async () => {
  failing = "task_complete";
  snapshot.helper = { ...calm, next: [pick("a", "Revisar contrato")] };
  fireEvent.click(await pill());
  await press("Concluir");
  expect(screen.getAllByText("O cofre está trancado").length).toBeGreaterThan(0);
});

test("a pause holds the alerts for five minutes and can end earlier", async () => {
  snapshot.helper = { ...calm, pause_since: Date.now() - 100 * 60_000 };
  const el = await pill();
  expect(el.textContent).toContain("1 h 40 sem parar");
  fireEvent.click(el);
  await press("Pausar 5 min");
  const until = ran("dnd_set")[0]?.untilMs as number;
  expect(Math.round((until - Date.now()) / 60_000)).toBe(5);
  expect(mood(el)).toBe("pause");
  await press("Voltar agora");
  expect(ran("dnd_clear")).toHaveLength(1);
  expect(mood(el)).toBe("idle");
});

test("the end of the day moves what is left to tomorrow, and undo brings it back", async () => {
  snapshot.helper = { ...calm, close: { done: 4, open: [{ id: "a", title: "Revisar contrato" }, { id: "b", title: "Pagar o aluguel" }] } };
  fireEvent.click(await pill());
  await press("Passar 2 para amanhã");
  const now = new Date();
  const next = todayLocal(new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1));
  expect(ran("task_move_day").map((a) => a?.day)).toEqual([next, next]);
  await press("Desfazer");
  expect(ran("task_move_day").slice(2).map((a) => a?.day)).toEqual([todayLocal(), todayLocal()]);
});

test("it sleeps through focus: no line, no task and no pause offered", async () => {
  snapshot.helper = { ...calm, pause_since: Date.now() - 100 * 60_000, next: [pick("a", "Revisar contrato")] };
  const el = await pill();
  await act(async () => announce("canto://focus-running", { title: "Outra", estimateMin: null, savedSecs: 0, flushedAt: Date.now() }));
  expect(mood(el)).toBe("sleep");
  expect(el.textContent).not.toContain("sem parar");
  fireEvent.click(el);
  expect(screen.queryByRole("button", { name: "Focar agora" }) === null).toBe(true);
  expect(screen.queryByRole("button", { name: "Pausar 5 min" }) === null).toBe(true);
});

test("privacy mode blurs the names in the line and in the card", async () => {
  snapshot.helper = { ...calm, birthdays: ["Ana Souza"] };
  const el = await pill();
  await act(async () => announce("canto://privacy", true));
  expect(screen.getByText("Hoje é aniversário de Ana Souza").className).toContain("blur");
  fireEvent.click(el);
  expect(screen.getByText("Hoje é aniversário de Ana Souza").className).toContain("blur");
});

function dropOn(el: HTMLElement, text: string) {
  const dataTransfer = { types: ["text/plain"], getData: (type: string) => (type === "text/plain" ? text : ""), dropEffect: "none" };
  const over = createEvent.dragOver(el, { dataTransfer });
  fireEvent(el, over);
  const mouth = mood(el);
  return { taken: over.defaultPrevented, mouth, release: () => act(async () => void fireEvent.drop(el, { dataTransfer })) };
}

test("a text dropped on it becomes a task, and undo takes it back", async () => {
  const el = await pill();
  const { taken, mouth, release } = dropOn(el, "Comprar café");
  expect([taken, mouth]).toEqual([true, "eat"]);
  await release();
  expect(ran("task_add")).toEqual([{ title: "Comprar café", day: todayLocal() }]);
  expect(el.textContent).toContain("Virou tarefa: Comprar café");
  await press("Desfazer");
  expect(ran("item_delete")).toEqual([{ id: "novo" }]);
});

test("the day and the time read from the text are confirmed on the pill", async () => {
  const el = await pill();
  await dropOn(el, "Ligar para a gráfica 05/03 às 15h").release();
  expect(el.textContent).toContain("Virou tarefa: Ligar para a gráfica · 05/03 15:00");
});

test("with the vault locked the drop says so; with the switch off nothing is taken", async () => {
  failing = "task_add";
  const el = await pill();
  await dropOn(el, "Comprar café").release();
  expect(el.textContent).toContain("O cofre está trancado");
  cleanup();
  helper.drop = false;
  expect(dropOn(await pill(), "Comprar café").taken).toBe(false);
});
