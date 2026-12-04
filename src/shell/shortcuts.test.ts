import { expect, test } from "bun:test";
import { interpret, SHORTCUT_GROUPS } from "./shortcuts";

const key = (key: string, extra: Partial<{ code: string; altKey: boolean; ctrlKey: boolean; metaKey: boolean; shiftKey: boolean }> = {}) => ({
  key,
  code: extra.code ?? "",
  altKey: false,
  ctrlKey: false,
  metaKey: false,
  ...extra,
});

test("Alt+number switches tabs by the physical code, even inside a field", () => {
  expect(interpret(key("1", { code: "Digit1", altKey: true }), true)).toEqual({ type: "tab", index: 1 });
  expect(interpret(key("¹", { code: "Digit6", altKey: true }), false)).toEqual({ type: "tab", index: 6 });
  expect(interpret(key("0", { code: "Digit0", altKey: true }), false)).toBeNull();
});

test("a bare number switches tabs outside text fields only, and Shift+number is left alone", () => {
  expect(interpret(key("3", { code: "Digit3" }), false)).toEqual({ type: "tab", index: 3 });
  expect(interpret(key("3", { code: "Digit3" }), true)).toBeNull();
  expect(interpret(key("#", { code: "Digit3", shiftKey: true }), false)).toBeNull();
  expect(interpret(key("3", { code: "Digit3", ctrlKey: true }), false)).toBeNull();
  expect(interpret(key("0", { code: "Digit0" }), false)).toBeNull();
});

test("a bare key doesn't steal typing", () => {
  expect(interpret(key("n"), true)).toBeNull();
  expect(interpret(key("/"), true)).toBeNull();
  expect(interpret(key("?"), true)).toBeNull();
  expect(interpret(key("n"), false)).toEqual({ type: "focus", target: "new" });
  expect(interpret(key("/"), false)).toEqual({ type: "focus", target: "search" });
  expect(interpret(key("?"), false)).toEqual({ type: "help" });
});

test("Ctrl+N and Ctrl+Alt+L are left to the system", () => {
  expect(interpret(key("n", { ctrlKey: true }), false)).toBeNull();
  expect(interpret(key("l", { code: "KeyL", altKey: true, ctrlKey: true }), false)).toBeNull();
  expect(interpret(key("l", { code: "KeyL", altKey: true }), false)).toEqual({ type: "lock" });
});

test("Alt+P toggles privacy mode", () => {
  expect(interpret(key("p", { code: "KeyP", altKey: true }), false)).toEqual({ type: "privacy" });
  expect(interpret(key("p", { code: "KeyP", altKey: true }), true)).toEqual({ type: "privacy" });
});

test("F11 toggles fullscreen even while typing, but not with a modifier", () => {
  expect(interpret(key("F11", { code: "F11" }), true)).toEqual({ type: "fullscreen" });
  expect(interpret(key("F11", { code: "F11", ctrlKey: true }), false)).toBeNull();
});

test("Ctrl+K opens the global search even while typing, but not with Alt or Meta added", () => {
  expect(interpret(key("k", { code: "KeyK", ctrlKey: true }), true, false)).toEqual({ type: "globalSearch" });
  expect(interpret(key("k", { code: "KeyK", ctrlKey: true, altKey: true }), false, false)).toBeNull();
  expect(interpret(key("k", { code: "KeyK", ctrlKey: true, metaKey: true }), false, false)).toBeNull();
});

test("on macOS the global search is Cmd+K, not Ctrl+K", () => {
  expect(interpret(key("k", { code: "KeyK", metaKey: true }), true, true)).toEqual({ type: "globalSearch" });
  expect(interpret(key("k", { code: "KeyK", ctrlKey: true }), false, true)).toBeNull();
});

test("Ctrl+Shift+P (Cmd+Shift+P on macOS) opens the palette, even while typing", () => {
  const shift = { shiftKey: true };
  expect(interpret({ ...key("P", { code: "KeyP", ctrlKey: true }), ...shift }, true, false)).toEqual({ type: "palette" });
  expect(interpret({ ...key("P", { code: "KeyP", metaKey: true }), ...shift }, false, true)).toEqual({ type: "palette" });
  expect(interpret({ ...key("P", { code: "KeyP", ctrlKey: true, altKey: true }), ...shift }, false, false)).toBeNull();
  expect(interpret(key("p", { code: "KeyP", ctrlKey: true }), false, false)).toBeNull();
});

test("the help lists the palette shortcut", () => {
  const items = SHORTCUT_GROUPS.flatMap((g) => g.items);
  expect(items.find((i) => i.description.startsWith("paleta de comandos"))?.keys).toEqual(["Ctrl", "Shift", "P"]);
});

test("Ctrl+, opens settings even while typing, but Ctrl+Shift+, and Alt+, do not", () => {
  const comma = { code: "Comma", ctrlKey: true };
  expect(interpret(key(",", comma), true, false)).toEqual({ type: "settings" });
  expect(interpret(key(",", { code: "Comma", metaKey: true }), false, true)).toEqual({ type: "settings" });
  expect(interpret(key(",", { ...comma, shiftKey: true }), false, false)).toBeNull();
  expect(interpret(key(",", { code: "Comma", altKey: true }), false, false)).toBeNull();
  expect(interpret(key(","), false, false), "a bare comma is typing").toBeNull();
});

test("the help lists the settings shortcut", () => {
  const keys = SHORTCUT_GROUPS.flatMap((g) => g.items).find((i) => i.description === "abrir os ajustes")?.keys;
  expect(keys?.at(-1)).toBe(",");
});
