import { afterEach, beforeEach, expect, mock, test } from "bun:test";
import { act } from "react";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";

const calls: string[] = [];
const emitted: { event: string; payload?: unknown }[] = [];
const heard = new Map<string, (e: { payload: unknown }) => void>();
let snapshot: Record<string, unknown>;

mock.module("@tauri-apps/api/core", () => ({
  invoke: (cmd: string) => {
    calls.push(cmd);
    if (cmd === "strip_config_get") return Promise.resolve({ enabled: true, edge: "top", items: ["weather", "cpu"] });
    if (cmd === "strip_snapshot") return Promise.resolve(snapshot);
    return Promise.resolve(null);
  },
}));
mock.module("@tauri-apps/api/event", () => ({
  listen: (event: string, cb: (e: { payload: unknown }) => void) => {
    heard.set(event, cb);
    return Promise.resolve(() => {});
  },
  emit: (event: string, payload?: unknown) => {
    emitted.push({ event, payload });
    return Promise.resolve();
  },
}));

const { default: StripWindow } = await import("./StripWindow");
const { focusStore } = await import("./features/tasks/focus");
const { shareFocus } = await import("./features/strip/sharedFocus");

const inMin = (min: number, title: string) => ({ title, start_ms: Date.now() + min * 60_000, place: "", meet: true });

beforeEach(() => {
  calls.length = 0;
  emitted.length = 0;
  heard.clear();
  snapshot = { cpu: 23, memory: 60, weather: { temp: 20, condition: "rain" }, event: null, agenda: [], reviews: 0, notices: 0, tasks: 0, health: { down: 0, total: 0 } };
});
afterEach(cleanup);

async function pill() {
  render(<StripWindow />);
  await act(async () => {});
  return screen.getByRole("button", { name: "Mini-dashboard do Canto" });
}

test("a file from before the option opens as one thing at a time: the clock and the chosen numbers", async () => {
  const el = await pill();
  expect(el.textContent).toMatch(/\d{2}:\d{2}/);
  expect(el.textContent).toContain("20°");
  expect(el.textContent).toContain("23%");
});

test("a meeting about to start replaces everything and can be joined without opening the pill", async () => {
  snapshot.agenda = [inMin(4.5, "Planejamento")];
  const el = await pill();
  expect(el.textContent).toBe("Planejamentoem 5 min");
  fireEvent.click(screen.getByRole("button", { name: "Entrar" }));
  expect(calls).toContain("strip_join");
  expect(el.getAttribute("aria-expanded")).toBe("false");
});

test("privacy mode blurs the meeting title on the pill and keeps the countdown clear", async () => {
  snapshot.agenda = [inMin(4.5, "Planejamento da sprint")];
  const el = await pill();
  expect(screen.getByText("Planejamento da sprint").className).toContain("blur-sm");
  expect(screen.getByText("em 5 min").className).not.toContain("blur-sm");
  await act(async () => heard.get("canto://privacy")?.({ payload: false }));
  expect(screen.getByText("Planejamento da sprint").className).not.toContain("blur-sm");
  expect(el.textContent).toContain("em 5 min");
});

test("privacy mode blurs the day meeting and task titles but keeps times and places separate", async () => {
  const start = Date.now() + 4 * 3_600_000;
  snapshot.agenda = [{ title: "Revisão de arquitetura", start_ms: start, place: "Sala Orion", meet: false }];
  Object.assign(snapshot, { tasks: 3, next_task: { id: "t1", title: "Revisar o PR" } });
  const el = await pill();
  fireEvent.click(el);
  const title = await screen.findByText("Revisão de arquitetura");
  expect(title.className).toContain("blur-sm");
  expect(screen.getByText("Sala Orion").className).toContain("blur-sm");
  const time = new Date(start).toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" });
  expect(screen.getAllByText(time).every((node) => !node.className.includes("blur-sm"))).toBe(true);
  expect(screen.getByText("Revisar o PR").className).toContain("blur-sm");
});

test("the pill asks for the running task, shows it and lets it go when the vault locks", async () => {
  const el = await pill();
  expect(emitted.map((e) => e.event)).toContain("canto://focus-running-ask");
  const say = heard.get("canto://focus-running")!;
  await act(async () => say({ payload: { title: "Revisar o PR", estimateMin: 45, savedSecs: 1260, flushedAt: Date.now() } }));
  expect(el.textContent).toContain("21:00");
  expect(el.textContent).toContain("Revisar o PR");
  await act(async () => say({ payload: null }));
  expect(el.textContent).not.toContain("Revisar o PR");
});

test("privacy mode blurs the focus task title on the pill but keeps the timer clear", async () => {
  const el = await pill();
  await act(async () => heard.get("canto://focus-running")!({ payload: { title: "Revisar o PR", estimateMin: 45, savedSecs: 1260, flushedAt: Date.now() } }));
  expect(screen.getByText("Revisar o PR").className).toContain("blur-sm");
  expect(screen.getByText("21:00").className).not.toContain("blur-sm");
  expect(el.textContent).toContain("21:00");
});

test("a click grows it into the day; a line opens its tab and Escape shrinks it back", async () => {
  snapshot.reviews = 9;
  const el = await pill();
  fireEvent.click(el);
  expect(el.getAttribute("aria-expanded")).toBe("true");
  fireEvent.click(screen.getByRole("button", { name: /Revisões pedidas/ }));
  expect(emitted.at(-1)).toEqual({ event: "canto://open-tab", payload: "github" });
  fireEvent.keyDown(window, { key: "Escape" });
  expect(screen.queryByRole("button", { name: /Revisões pedidas/ }) === null).toBe(true);
});

test("a focused task that is also the next one is not said twice; the count of open tasks stays", async () => {
  Object.assign(snapshot, { tasks: 3, next_task: { id: "t1", title: "Revisar o PR" } });
  const el = await pill();
  await act(async () => heard.get("canto://focus-running")!({ payload: { title: "Revisar o PR", estimateMin: null, savedSecs: 0, flushedAt: Date.now() } }));
  fireEvent.click(el);
  expect(screen.getAllByText("Revisar o PR")).toHaveLength(1);
  expect(screen.queryByText("Concluir") === null).toBe(true);
  expect(screen.getByRole("button", { name: /Tarefas abertas/ }).textContent).toContain("3");
});

test("an empty day says so", async () => {
  fireEvent.click(await pill());
  expect(screen.getByText("Nada marcado para o resto do dia")).toBeTruthy();
});

test("the widget announces the task in focus and its end", async () => {
  const stop = shareFocus();
  await focusStore.start({ id: "t1", title: "Revisar o PR", estimateMin: 45, trackedSecs: 60 });
  expect(emitted.at(-1)).toMatchObject({ event: "canto://focus-running", payload: { title: "Revisar o PR", savedSecs: 60 } });
  focusStore.discard();
  expect(emitted.at(-1)).toEqual({ event: "canto://focus-running", payload: null });
  stop();
});

test("a sign-in code is copied by Rust from the pill or from the day, and leaves at once", async () => {
  snapshot.code = { value: "482913", from: "Exemplo", at: 1 };
  const el = await pill();
  expect(el.textContent).toBe("482913Exemplo");
  await act(async () => void fireEvent.click(el));
  const copy = screen.getByRole("button", { name: "copiar o código de Exemplo" });
  await act(async () => void fireEvent.click(copy));
  await act(async () => void fireEvent.click(copy));
  expect(calls.filter((c) => c === "gmail_code_copy")).toHaveLength(1);
  expect(screen.getByRole("button", { name: "Copiado" })).toBeTruthy();
  await act(async () => new Promise((r) => setTimeout(r, 1300)));
  expect(document.body.textContent).not.toContain("482913");
});

test("a code stays blurred until the widget says privacy mode is off", async () => {
  snapshot.code = { value: "482913", from: "Exemplo", at: 1 };
  await pill();
  expect(screen.getByText("482913").className).toContain("blur");
  await act(async () => heard.get("canto://privacy")?.({ payload: false }));
  expect(screen.getByText("482913").className).not.toContain("blur");
});

test("a copied image shows as soon as the app tells the pill and leaves with it", async () => {
  const el = await pill();
  const before = snapshot;
  snapshot = { ...before, shot: { id: "ab12", width: 1600, height: 900 } };
  await act(async () => heard.get("strip-news")!({ payload: null }));
  expect(el.textContent).toBe("Imagem copiada");
  fireEvent.click(screen.getByRole("button", { name: "Abrir" }));
  expect(calls).toContain("clip_fresh_open");
  snapshot = before;
  await act(async () => heard.get("strip-news")!({ payload: null }));
  expect(el.textContent).toMatch(/\d{2}:\d{2}/);
});

test("hovering does not grow the pill while the copied image waits to be dragged, a click does", async () => {
  snapshot.shot = { id: "ab12", width: 1600, height: 900 };
  const el = await pill();
  fireEvent.mouseEnter(el.closest("[data-pill-view]")!.parentElement!);
  expect(el.getAttribute("aria-expanded")).toBe("false");
  fireEvent.click(el);
  expect(screen.getByRole("button", { name: "Mini-dashboard do Canto" }).getAttribute("aria-expanded")).toBe("true");
});
