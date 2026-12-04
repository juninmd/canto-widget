import { afterEach, expect, mock, test } from "bun:test";
import { act } from "react";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";

const calls: { cmd: string; args: unknown }[] = [];
let refuse = false;

mock.module("@tauri-apps/api/core", () => ({
  invoke: (cmd: string, args: { accelerator?: string }) => {
    calls.push({ cmd, args });
    if (cmd === "toggle_shortcut_get") return Promise.resolve({ accelerator: "Ctrl+Alt+Espaço", default: "Ctrl+Alt+Espaço" });
    if (refuse) return Promise.reject("atalho indisponível");
    return Promise.resolve({ accelerator: args.accelerator || "Ctrl+Alt+Espaço", default: "Ctrl+Alt+Espaço" });
  },
}));

const { default: ShortcutsSection } = await import("./ShortcutsSection");

afterEach(() => {
  cleanup();
  calls.length = 0;
  refuse = false;
});

test("pressing a combination in capture mode saves it in Rust and shows it", async () => {
  render(<ShortcutsSection onOpen={() => {}} />);
  await act(async () => {});
  fireEvent.click(screen.getByText("trocar o atalho de mostrar/esconder"));
  await act(async () => {
    fireEvent.keyDown(window, { code: "Space", ctrlKey: true, shiftKey: true });
  });
  expect(calls.find((c) => c.cmd === "toggle_shortcut_set")?.args).toEqual({ accelerator: "Ctrl+Shift+Space" });
  expect(screen.getAllByText("Ctrl+Shift+Space").length).toBeGreaterThan(0);
});

test("a bare key is ignored while capturing and the reset button sends empty text", async () => {
  render(<ShortcutsSection onOpen={() => {}} />);
  await act(async () => {});
  fireEvent.click(screen.getByText("trocar o atalho de mostrar/esconder"));
  fireEvent.keyDown(window, { code: "KeyA" });
  expect(calls.some((c) => c.cmd === "toggle_shortcut_set")).toBe(false);
  fireEvent.keyDown(window, { code: "Escape", key: "Escape" });
  await act(async () => {
    fireEvent.click(screen.getByText("voltar ao padrão"));
  });
  expect(calls.find((c) => c.cmd === "toggle_shortcut_set")?.args).toEqual({ accelerator: "" });
});

test("a refusal from Rust is reported and the old shortcut stays on screen", async () => {
  const errors: string[] = [];
  render(<ShortcutsSection onOpen={() => {}} onError={(m) => errors.push(m)} />);
  await act(async () => {});
  refuse = true;
  fireEvent.click(screen.getByText("trocar o atalho de mostrar/esconder"));
  await act(async () => {
    fireEvent.keyDown(window, { code: "KeyM", ctrlKey: true, altKey: true });
  });
  expect(errors.length).toBeGreaterThan(0);
  expect(screen.queryByText("Ctrl+Alt+M")).toBeNull();
});
