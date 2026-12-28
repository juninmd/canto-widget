import { afterEach, beforeEach, expect, mock, test } from "bun:test";
import { act } from "react";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import type { AgendaItem } from "../../lib/api";

const calls: { cmd: string; args?: Record<string, unknown> }[] = [];
mock.module("@tauri-apps/api/core", () => ({
  invoke: (cmd: string, args?: Record<string, unknown>) => {
    calls.push({ cmd, args });
    return Promise.resolve(cmd === "window_config" ? { alert_side: side } : null);
  },
}));
let side = "right";
let cursor: ((e: { payload: [number, number] | null }) => void) | undefined;
mock.module("@tauri-apps/api/event", () => ({
  emit: () => Promise.resolve(),
  listen: (event: string, cb: typeof cursor, opts?: { target?: string }) => {
    if (event === "canto://cursor" && opts?.target === "alert") cursor = cb;
    return Promise.resolve(() => {});
  },
}));
mock.module("@tauri-apps/api/window", () => ({ getCurrentWindow: () => ({ label: "alert" }) }));
mock.module("./sound", () => ({ playAlert: () => Promise.resolve() }));

const { default: CompactAlerts } = await import("./CompactAlerts");
const { flushDue } = await import("./dueTimers");
const { FRESH_MS } = await import("./useArrivals");

const at = (min: number) => new Date(Date.now() + min * 60_000).toISOString();
const base = { end: "", all_day: false, location: "", meet: "", link: "" };
const meeting: AgendaItem = {
  ...base,
  id: "ev1",
  title: "Planejamento",
  start: at(4),
  meet: "https://meet.google.com/aaa-bbbb-ccc",
  attendees: [{ name: "Bia Souza", email: "bia@example.com", response: "accepted" }],
} as AgendaItem;
const outage: AgendaItem = { ...base, id: "status:github", title: "GitHub", start: at(-18), tag: "critical" };
const task = (n: number): AgendaItem => ({ ...base, id: `task:t${n}`, title: `tarefa ${n}`, start: at(-n) });

const wait = (ms: number) => act(async () => void (await new Promise((r) => setTimeout(r, ms))));
const later = (ms: number) => act(async () => flushDue(Date.now() + ms));
const row = (id: string) => document.querySelector<HTMLElement>(`[data-alert-id="alert:${id}"]`)!;
const main = (id: string) => row(id).querySelector<HTMLElement>("button[aria-expanded]")!;
const pane = () => document.querySelector<HTMLElement>("[data-alert-pane]");
const joinButton = () => [...row("ev1").querySelectorAll("button")].find((b) => b.textContent === "Entrar")!;
const over = (el: Element) => act(async () => void fireEvent.pointerOver(el, { pointerType: "mouse" }));
const leave = () => act(async () => void fireEvent.pointerLeave(document.querySelector("[data-alerts]")!, { pointerType: "mouse" }));

async function show(events: AgendaItem[], display: object = {}, edge = false) {
  localStorage.setItem("canto.alerts.display", JSON.stringify(display));
  const closed: string[] = [];
  const ui = (list: AgendaItem[]) => <CompactAlerts events={list} edge={edge} onDismiss={(id) => closed.push(id)} />;
  const view = render(ui(events));
  await wait(5);
  return { closed, update: async (list: AgendaItem[]) => (view.rerender(ui(list)), await wait(5)) };
}

beforeEach(() => {
  calls.length = 0;
  cursor = undefined;
  side = "right";
});
afterEach(() => {
  cleanup();
  localStorage.clear();
});

test("an alert arrives as one line and shows its details only under a cursor that stays", async () => {
  await show([outage]);
  expect(row("status:github").textContent).toContain("GitHub");
  expect(pane() === null).toBe(true);
  await over(row("status:github"));
  await wait(40);
  await leave();
  await wait(200);
  expect(pane() === null).toBe(true);

  await over(row("status:github"));
  await wait(200);
  expect(pane()?.getAttribute("aria-label")).toContain("GitHub");
  // On the way from the row to the pane the details hold.
  await leave();
  await wait(80);
  await over(pane()!);
  await wait(300);
  expect(pane() === null).toBe(false);
  await leave();
  await wait(320);
  expect(pane() === null).toBe(true);
});

test("the cursor moving over the same row again and again still opens it on time", async () => {
  await show([outage]);
  for (let i = 0; i < 6; i++) {
    await over(row("status:github"));
    await wait(40);
  }
  expect(pane() === null).toBe(false);
});

test("only a meeting arrives open, and it folds back once the cursor has come and gone", async () => {
  await show([outage, meeting]);
  expect(pane()?.getAttribute("aria-label")).toContain("Planejamento");
  // Nobody looked yet: a cursor elsewhere must not close it.
  await leave();
  await wait(320);
  expect(pane() === null).toBe(false);
  await over(pane()!);
  await leave();
  await wait(320);
  expect(pane() === null).toBe(true);
});

test("what arrives open follows the choice in Settings", async () => {
  await show([meeting, outage], { arrive: "none" });
  expect(pane() === null).toBe(true);
  cleanup();
  await show([outage], { arrive: "severe" });
  expect(pane()?.getAttribute("aria-label")).toContain("GitHub");
  cleanup();
  await show([task(1)], { arrive: "severe" });
  expect(pane() === null).toBe(true);
});

test("a click pins the details and asks for the keyboard; Esc lets both go", async () => {
  await show([task(1)]);
  expect(calls.some((c) => c.cmd === "strip_focus")).toBe(false);
  await act(async () => void fireEvent.click(main("task:t1"), { detail: 1 }));
  await leave();
  await wait(320);
  expect(pane() === null).toBe(false);
  expect(calls.filter((c) => c.cmd === "strip_focus").at(-1)?.args).toEqual({ on: true });
  await act(async () => void fireEvent.keyDown(window, { key: "Escape" }));
  expect(pane() === null).toBe(true);
  expect(calls.filter((c) => c.cmd === "strip_focus").at(-1)?.args).toEqual({ on: false });
  expect(calls.some((c) => c.cmd === "alert_close")).toBe(false);
});

test("the keyboard goes from the row straight to the buttons", async () => {
  await show([task(1)]);
  // Tab already opened the details, as `:focus-visible` does in a real browser: Enter must still walk in.
  await over(row("task:t1"));
  await wait(200);
  await act(async () => void fireEvent.click(main("task:t1"), { detail: 0 }));
  expect(document.activeElement?.closest("[data-alert-pane]") === null).toBe(false);
});

test("an alert that arrives never swaps the details someone pinned", async () => {
  const { update } = await show([task(1)]);
  await act(async () => void fireEvent.click(main("task:t1"), { detail: 1 }));
  await update([task(1), meeting]);
  expect(pane()?.getAttribute("aria-label")).toContain("tarefa 1");
});

test("a pile keeps three lines, the worst first, with the rest and the way out in sight", async () => {
  const { closed } = await show([task(1), task(2), task(3), task(4), outage]);
  const ids = () => [...document.querySelectorAll<HTMLElement>("[data-alert-id]")].map((r) => r.dataset.alertId);
  expect(ids()).toHaveLength(3);
  expect(ids()[0]).toBe("alert:status:github");
  fireEvent.click(screen.getByRole("button", { name: "mais 2" }));
  expect(ids()).toHaveLength(5);
  fireEvent.click(screen.getByRole("button", { name: "fechar todos" }));
  expect(calls.some((c) => c.cmd === "alert_close_all")).toBe(true);
  expect(closed).toHaveLength(5);
});

test("a meeting's line shows who is coming and joins without opening anything", async () => {
  const { closed } = await show([meeting], { arrive: "none" });
  expect(row("ev1").querySelector("[data-faces]")?.getAttribute("title")).toContain("Bia Souza");
  fireEvent.click(joinButton());
  expect(calls.find((c) => c.cmd === "open_link")).toBeTruthy();
  expect(calls.find((c) => c.cmd === "alert_close")?.args).toMatchObject({ id: "ev1", outcome: "done" });
  expect(closed).toEqual(["ev1"]);
});

test("on the edge the line shrinks to an icon that keeps its name", async () => {
  await show([task(1)], {}, true);
  expect(row("task:t1").textContent).toContain("tarefa 1");
  await later(FRESH_MS);
  expect(row("task:t1").textContent).toBe("");
  expect(main("task:t1").getAttribute("aria-label")).toContain("tarefa 1");
});

test("where the page gets no mouse events, the cursor told by the app opens the details", async () => {
  await show([outage]);
  expect(cursor).toBeTruthy();
  const original = document.elementFromPoint;
  document.elementFromPoint = () => row("status:github");
  try {
    await act(async () => cursor!({ payload: [10, 10] }));
    await wait(200);
    expect(pane() === null).toBe(false);
    await act(async () => cursor!({ payload: null }));
    await wait(320);
    expect(pane() === null).toBe(true);
  } finally {
    document.elementFromPoint = original;
  }
});

test("a side changed in Settings is followed from the next alert on", async () => {
  const { update } = await show([task(1)]);
  const hugs = () => document.querySelector("[data-alerts]")!.className;
  expect(hugs()).toContain("right-0");
  await update([]);
  side = "left";
  await update([task(2)]);
  expect(hugs()).toContain("left-0");
});
