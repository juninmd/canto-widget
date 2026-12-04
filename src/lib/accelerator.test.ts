import { expect, test } from "bun:test";
import { acceleratorFromEvent, prettyAccelerator } from "./accelerator";

const press = (code: string, mods: Partial<Record<"ctrlKey" | "altKey" | "shiftKey" | "metaKey", boolean>> = {}) => ({
  code,
  ctrlKey: false,
  altKey: false,
  shiftKey: false,
  metaKey: false,
  ...mods,
});

test("a combination becomes the text Rust parses", () => {
  expect(acceleratorFromEvent(press("Space", { ctrlKey: true, shiftKey: true }))).toBe("Ctrl+Shift+Space");
  expect(acceleratorFromEvent(press("KeyK", { metaKey: true, altKey: true }))).toBe("Alt+Super+KeyK");
});

test("a bare key or a lone modifier is not a global shortcut", () => {
  expect(acceleratorFromEvent(press("Space"))).toBeNull();
  expect(acceleratorFromEvent(press("ControlLeft", { ctrlKey: true }))).toBeNull();
});

test("the label drops the key-code prefixes", () => {
  expect(prettyAccelerator("Ctrl+Alt+KeyM", false)).toBe("Ctrl+Alt+M");
  expect(prettyAccelerator("Super+Digit1", false)).toBe("Win+1");
  expect(prettyAccelerator("Super+Alt+Space", true)).toBe("⌘+⌥+Space");
});
