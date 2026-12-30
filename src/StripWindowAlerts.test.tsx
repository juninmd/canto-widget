import { afterEach, beforeEach, expect, mock, test } from "bun:test";
import { act } from "react";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";

const calls: string[] = [];
const heard = new Map<string, Set<(e: { payload: unknown }) => void>>();
let pending: Record<string, unknown>[] = [];
let cfg: Record<string, unknown>;

mock.module("@tauri-apps/api/core", () => ({
  invoke: (cmd: string) => {
    calls.push(cmd);
    if (cmd === "strip_config_get") return Promise.resolve(cfg);
    if (cmd === "strip_snapshot") return Promise.resolve({ cpu: 23, memory: 60, weather: null, event: null, agenda: [], reviews: 0, notices: 0, tasks: 0, health: { down: 0, total: 0 } });
    if (cmd === "alert_payload") return Promise.resolve(pending);
    if (cmd === "vault_status") return Promise.resolve({ exists: true, unlocked: true });
    return Promise.resolve(null);
  },
}));
mock.module("@tauri-apps/api/event", () => ({
  listen: (event: string, cb: (e: { payload: unknown }) => void) => {
    heard.set(event, (heard.get(event) ?? new Set()).add(cb));
    return Promise.resolve(() => heard.get(event)?.delete(cb));
  },
  emit: () => Promise.resolve(),
}));

const { default: StripWindow } = await import("./StripWindow");
const { default: AlertWindow } = await import("./AlertWindow");
const { flushDue } = await import("./features/alerts/dueTimers");

const at = (min: number) => new Date(Date.now() + min * 60_000).toISOString();
const alert = (id: string, title: string, start: string) => ({ id, title, start, end: "", all_day: false, location: "", meet: "", link: "" });
const wait = (ms = 5) => act(async () => void (await new Promise((r) => setTimeout(r, ms))));
const tell = (event: string, payload: unknown) => act(async () => heard.get(event)?.forEach((cb) => cb({ payload })));
const pill = () => screen.getByRole("button", { name: "Mini-dashboard do Canto" });
const view = () => document.querySelector("[data-pill-view]")?.getAttribute("data-pill-view");
const panel = () => document.querySelector('[data-alerts="pill"]');

beforeEach(() => {
  calls.length = 0;
  heard.clear();
  pending = [];
  cfg = { enabled: true, alerts: true, edge: "top", items: ["cpu"] };
});
afterEach(() => {
  cleanup();
  localStorage.clear();
});

test("the pill says what arrived for a moment, then only how many wait", async () => {
  pending = [alert("task:t1", "pagar boleto", at(-1)), alert("task:t2", "regar plantas", at(-2))];
  render(<StripWindow />);
  await wait();
  expect(view()).toBe("alert");
  expect(pill().textContent).toMatch(/pagar boleto|regar plantas/);
  await act(async () => flushDue(Date.now() + 5000));
  expect(pill().textContent).toContain("23%");
  expect(screen.getByRole("button", { name: "avisos pendentes: 2" }).textContent).toBe("2");
});

test("opening the pill lists the alerts, and the counter swaps them with the day", async () => {
  pending = [alert("task:t1", "pagar boleto", at(-1)), alert("task:t2", "regar plantas", at(-2))];
  render(<StripWindow />);
  await wait();
  fireEvent.click(pill());
  expect(view()).toBe("alerts");
  expect(document.querySelectorAll("[data-alert-id]")).toHaveLength(2);
  const chip = screen.getByRole("button", { name: "avisos pendentes: 2" });
  fireEvent.click(chip);
  expect(view()).toBe("day");
  fireEvent.click(chip);
  fireEvent.click(screen.getByRole("button", { name: "fechar todos" }));
  await wait();
  expect(calls).toContain("alert_close_all");
  expect(view()).toBe("day");
});

test("a meeting opens the pill without taking the keyboard, and only a visit folds it", async () => {
  pending = [alert("ev1", "Planejamento", at(4))];
  render(<StripWindow />);
  await wait();
  expect(panel() === null).toBe(false);
  // macOS repeats "the cursor is elsewhere" all the time.
  await tell("strip-hover", false);
  await wait(300);
  expect(panel() === null).toBe(false);
  await tell("strip-hover", true);
  await tell("strip-hover", false);
  await wait(300);
  expect(panel() === null).toBe(true);
});

test("a pill that wasn't told to leaves the alerts alone", async () => {
  cfg.alerts = false;
  pending = [alert("ev1", "Planejamento", at(4))];
  render(<StripWindow />);
  await wait();
  expect(calls).not.toContain("alert_payload");
  expect(document.querySelector("[data-alert-chip]") === null).toBe(true);
});

test("the pop-up stays silent while the pill lists the alerts, and takes them back when it goes off", async () => {
  pending = [alert("task:t1", "pagar boleto", at(-1))];
  render(<AlertWindow />);
  await wait();
  expect(calls).not.toContain("alert_payload");
  expect(calls).not.toContain("alert_settle");
  await tell("strip-config", { ...cfg, enabled: false });
  await wait();
  expect(document.querySelector('[data-alerts="line"]')?.textContent).toContain("pagar boleto");
});
