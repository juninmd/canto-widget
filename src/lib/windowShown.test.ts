import { afterEach, expect, mock, test } from "bun:test";

let hides = 0;
mock.module("@tauri-apps/api/window", () => ({
  getCurrentWindow: () => ({
    label: "main",
    isVisible: () => Promise.resolve(true),
    hide: () => {
      hides += 1;
      return Promise.resolve();
    },
  }),
}));
const listening: { event: string; target: unknown }[] = [];
mock.module("@tauri-apps/api/event", () => ({
  listen: (event: string, _run: unknown, options?: { target?: unknown }) => {
    listening.push({ event, target: options?.target });
    return Promise.resolve(() => {});
  },
}));
const { hideWindow, setWindowShown, subscribeWindowShown, windowShown } = await import("./windowShown");

afterEach(() => setWindowShown(true));

test("hiding from the UI pauses polls before the OS reports anything", async () => {
  const seen: boolean[] = [];
  const stop = subscribeWindowShown(() => seen.push(windowShown()));
  await hideWindow();
  expect(hides).toBe(1);
  expect(windowShown()).toBe(false);
  expect(seen).toEqual([false]);
  stop();
});

test("focus or a pointer in the window wakes polls up, so a missed event never leaves them asleep", () => {
  const stop = subscribeWindowShown(() => {});
  setWindowShown(false);
  window.dispatchEvent(new Event("focus"));
  expect(windowShown()).toBe(true);
  setWindowShown(false);
  window.dispatchEvent(new Event("pointermove"));
  expect(windowShown()).toBe(true);
  stop();
});

test("only this window's own hide counts: the mini-dashboard hiding must not freeze the widget", async () => {
  // Another test file may have wired the shared module already: a fresh copy wires itself here.
  const fresh = (await import(`./windowShown.ts?${Date.now()}`)) as typeof import("./windowShown");
  listening.length = 0;
  const stop = fresh.subscribeWindowShown(() => {});
  for (let i = 0; i < 20 && listening.length === 0; i++) await new Promise((r) => setTimeout(r, 5));
  expect(listening).toEqual([{ event: "canto://window-shown", target: "main" }]);
  stop();
});
