import { afterEach, beforeEach, expect, mock, test } from "bun:test";
import { act } from "react";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";

const calls: { cmd: string; args?: unknown }[] = [];
const emitted: { event: string; payload?: unknown }[] = [];
const heard = new Map<string, (e: { payload: unknown }) => void>();
let snapshot: Record<string, unknown>;
let mode: "one" | "all";

mock.module("@tauri-apps/api/core", () => ({
  invoke: (cmd: string, args?: unknown) => {
    calls.push({ cmd, args });
    if (cmd === "strip_config_get") return Promise.resolve({ enabled: true, edge: "top", items: ["cpu"], mode });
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

const calm = { quiet: false, broken: [], passed: null, stalled: 0, stalled_hours: 48, down: 0 };
const broken = [{ repo: "acme/canto", job: "build", url: "https://github.com/acme/canto/runs/1", sha: "a1" }];

beforeEach(() => {
  mode = "one";
  calls.length = 0;
  emitted.length = 0;
  heard.clear();
  snapshot = { cpu: 23, memory: 60, weather: null, event: null, agenda: [], reviews: 0, notices: 0, tasks: 0, health: { down: 0, total: 0 }, canary: calm };
});
afterEach(cleanup);

async function pill() {
  render(<StripWindow />);
  await act(async () => {});
  return screen.getByRole("button", { name: "Mini-dashboard do Canto" });
}
const mood = (el: HTMLElement) => el.querySelector(".canto-canary")?.getAttribute("data-mood");

test("the bird lives on the pill in both modes, says nothing by itself and leaves when switched off", async () => {
  for (const each of ["one", "all"] as const) {
    mode = each;
    const el = await pill();
    expect(mood(el)).toBe("idle");
    fireEvent.click(el);
    expect(mood(el)).toBe("idle");
    expect(screen.queryByText("A main quebrou")).toBeNull();
    cleanup();
  }
  snapshot.canary = null;
  expect(mood(await pill())).toBeUndefined();
});

test("a broken main knocks it down; the open pill leads to the job and it gets up", async () => {
  for (const each of ["one", "all"] as const) {
    mode = each;
    calls.length = 0;
    snapshot.canary = { ...calm, broken };
    const el = await pill();
    expect(mood(el)).toBe("faint");
    fireEvent.click(el);
    const line = screen.getByRole("button", { name: /A main quebrou/ });
    expect(line.textContent).toBe("A main quebroucanto · build");
    fireEvent.click(line);
    expect(calls).toContainEqual({ cmd: "open_link", args: { url: broken[0].url } });
    expect(mood(el)).toBe("idle");
    expect(screen.getByRole("button", { name: /A main quebrou/ })).toBeTruthy();
    cleanup();
  }
});

test("a break with no link on GitHub opens the tab instead", async () => {
  snapshot.canary = { ...calm, broken: [{ ...broken[0], url: "" }] };
  fireEvent.click(await pill());
  fireEvent.click(screen.getByRole("button", { name: /A main quebrou/ }));
  expect(calls.some((c) => c.cmd === "open_link")).toBe(false);
  expect(emitted.at(-1)).toEqual({ event: "canto://open-tab", payload: "github" });
});

test("services and waiting PRs are counted, and each leads to its own tab", async () => {
  snapshot.canary = { ...calm, down: 2, stalled: 1 };
  const el = await pill();
  expect(mood(el)).toBe("helmet");
  fireEvent.click(el);
  fireEvent.click(screen.getByRole("button", { name: "2 serviços fora do ar" }));
  expect(emitted.at(-1)).toEqual({ event: "canto://open-tab", payload: "status" });
  fireEvent.click(screen.getByRole("button", { name: "1 PR seu sem revisão há mais de 48 h" }));
  expect(emitted.at(-1)).toEqual({ event: "canto://open-tab", payload: "github" });
});

test("it sleeps while a task is in focus or the alerts are held, and what broke is still listed", async () => {
  snapshot.canary = { ...calm, broken };
  const el = await pill();
  await act(async () => heard.get("canto://focus-running")!({ payload: { title: "Revisar", estimateMin: null, savedSecs: 0, flushedAt: Date.now() } }));
  expect(mood(el)).toBe("sleep");
  fireEvent.click(el);
  expect(screen.getByText("A main quebrou")).toBeTruthy();
  cleanup();
  snapshot.canary = { ...calm, quiet: true };
  fireEvent.click(await pill());
  expect(screen.getByText("Dormindo para não atrapalhar")).toBeTruthy();
});

test("the name of the repository is blurred in privacy mode", async () => {
  snapshot.canary = { ...calm, passed: "acme/canto#12" };
  const el = await pill();
  expect(mood(el)).toBe("sing");
  fireEvent.click(el);
  expect(screen.getByText("canto#12").className).toContain("blur");
  await act(async () => heard.get("canto://privacy")!({ payload: false }));
  expect(screen.getByText("canto#12").className).not.toContain("blur");
});
