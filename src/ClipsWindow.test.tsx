import { afterEach, beforeEach, expect, mock, test } from "bun:test";
import { act } from "react";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";

const calls: { cmd: string; args?: Record<string, unknown> }[] = [];
const heard = new Map<string, (e: { payload: unknown }) => void>();
let copyFails = false;

const clip = (id: string, preview: string, more: object = {}) => ({ id, preview, chars: preview.length, kept: preview.length, truncated: false, copied_at: Date.now(), pinned: false, ...more });
const ALL = [clip("a", "https://example.com/guia"), clip("b", "#4ade80"), clip("c", '{"status":"ok"}')];

mock.module("@tauri-apps/api/core", () => ({
  invoke: (cmd: string, args?: Record<string, unknown>) => {
    calls.push({ cmd, args });
    if (cmd === "clip_list") return Promise.resolve({ items: ALL.filter((i) => i.preview.includes(String(args?.query))), max_pinned: 100 });
    if (cmd === "clip_copy" && copyFails) return Promise.reject(new Error("clipboard ocupado"));
    return Promise.resolve(null);
  },
}));
mock.module("@tauri-apps/api/event", () => ({
  listen: (event: string, cb: (e: { payload: unknown }) => void) => {
    heard.set(event, cb);
    return Promise.resolve(() => {});
  },
  emit: () => Promise.resolve(),
}));

const { default: ClipsWindow } = await import("./ClipsWindow");
const cmds = () => calls.map((c) => c.cmd);

beforeEach(() => {
  calls.length = 0;
  heard.clear();
  copyFails = false;
});
afterEach(cleanup);

async function open() {
  render(<ClipsWindow />);
  await act(async () => heard.get("canto://clips")!({ payload: null }));
  return screen.getByRole("combobox");
}
const chosen = () => screen.getByRole("option", { selected: true }).textContent;

test("nothing is read from the history before the shortcut opens the window", async () => {
  render(<ClipsWindow />);
  await act(async () => {});
  expect(cmds()).not.toContain("clip_list");
});

test("the arrows go round the list and Enter copies the chosen one, then leaves", async () => {
  const box = await open();
  expect(chosen()).toContain("example.com");
  fireEvent.keyDown(box, { key: "ArrowDown" });
  expect(chosen()).toBe("#4ade80");
  fireEvent.keyDown(box, { key: "ArrowUp" });
  fireEvent.keyDown(box, { key: "ArrowUp" });
  expect(chosen()).toBe('{"status":"ok"}');
  expect(box.getAttribute("aria-activedescendant")).toBe(screen.getByRole("option", { selected: true }).id);
  await act(async () => void fireEvent.keyDown(box, { key: "Enter" }));
  expect(calls.find((c) => c.cmd === "clip_copy")?.args).toEqual({ id: "c" });
  expect(cmds().at(-1)).toBe("capture_close");
});

test("a copy that fails keeps the window open and says why", async () => {
  copyFails = true;
  const box = await open();
  await act(async () => void fireEvent.keyDown(box, { key: "Enter" }));
  expect(screen.getByRole("alert").textContent).toContain("clipboard ocupado");
  expect(cmds()).not.toContain("capture_close");
});

test("Enter with nothing found copies nothing; Esc clears the search first and then leaves", async () => {
  const box = await open();
  await act(async () => void fireEvent.change(box, { target: { value: "zzz" } }));
  expect(screen.getByText("nada encontrado")).toBeTruthy();
  await act(async () => void fireEvent.keyDown(box, { key: "Enter" }));
  expect(cmds()).not.toContain("clip_copy");
  await act(async () => void fireEvent.keyDown(box, { key: "Escape" }));
  expect(cmds()).not.toContain("capture_close");
  await act(async () => void fireEvent.keyDown(box, { key: "Escape" }));
  expect(cmds()).toContain("capture_close");
});

test("losing focus takes the texts off the page and coming back reads them again", async () => {
  await open();
  fireEvent.blur(window);
  expect(screen.queryAllByRole("option")).toHaveLength(0);
  await act(async () => void fireEvent.focus(window));
  expect(screen.getAllByRole("option")).toHaveLength(3);
});

test("the texts stay blurred until the widget says privacy is off", async () => {
  await open();
  const blurred = () => screen.getAllByRole("option")[0].querySelector(".truncate")!.className.includes("blur-sm");
  expect(blurred()).toBe(true);
  await act(async () => heard.get("canto://privacy")!({ payload: false }));
  expect(blurred()).toBe(false);
  await act(async () => heard.get("canto://privacy")!({ payload: true }));
  expect(blurred()).toBe(true);
});
