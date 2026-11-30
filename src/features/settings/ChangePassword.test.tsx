import { afterEach, beforeEach, expect, mock, test } from "bun:test";
import { act } from "react";
import { cleanup, createEvent, fireEvent, render, screen } from "@testing-library/react";

let calls: { cmd: string; args: unknown }[] = [];
const ok = (biometricDisabled = false, pending = false) => () => Promise.resolve({ biometricDisabled, pending });
let response: () => Promise<unknown> = ok();

mock.module("@tauri-apps/api/core", () => ({
  invoke: (cmd: string, args: unknown) => {
    calls.push({ cmd, args });
    return response();
  },
}));

const { default: ChangePassword } = await import("./ChangePassword");
const { ToastProvider } = await import("../../lib/toast");

async function fill(current: string, next: string, confirm: string) {
  render(
    <ToastProvider>
      <ChangePassword onChanged={() => {}} />
    </ToastProvider>,
  );
  fireEvent.click(screen.getByText("trocar senha mestra"));
  fireEvent.change(screen.getByLabelText("senha atual"), { target: { value: current } });
  fireEvent.change(screen.getByLabelText("nova senha"), { target: { value: next } });
  fireEvent.change(screen.getByLabelText("repita a nova senha"), { target: { value: confirm } });
  await act(async () => {
    fireEvent.click(screen.getByText("trocar senha"));
  });
}

beforeEach(() => {
  calls = [];
  response = ok();
});

afterEach(cleanup);

test("a mismatched confirmation never reaches the vault", async () => {
  await fill("senha-atual-forte", "nova-senha-forte-123", "outra-senha");
  expect(calls).toEqual([]);
  expect(screen.getByText(/não conferem/)).toBeTruthy();
});

test("the change sends current and new password to Rust and closes the form", async () => {
  await fill("senha-atual-forte", "nova-senha-forte-123", "nova-senha-forte-123");
  expect(calls).toEqual([{ cmd: "vault_change_password", args: { currentPassword: "senha-atual-forte", newPassword: "nova-senha-forte-123" } }]);
  expect(screen.queryByLabelText("senha atual")).toBeNull();
  expect(screen.getByText("senha mestra trocada")).toBeTruthy();
});

test("biometrics disabled by the change is reported to the user", async () => {
  response = ok(true);
  await fill("senha-atual-forte", "nova-senha-forte-123", "nova-senha-forte-123");
  expect(screen.getByText(/ative a biometria de novo/)).toBeTruthy();
});

test("a wrong current password stays on the form, with the vault's error", async () => {
  response = () => Promise.reject("a senha atual nao confere");
  await fill("chute", "nova-senha-forte-123", "nova-senha-forte-123");
  expect(screen.getByText("a senha atual nao confere")).toBeTruthy();
  expect(screen.getByLabelText("senha atual")).toBeTruthy();
});
test("a file still waiting after the change tells the user how to finish it", async () => {
  response = ok(false, true);
  await fill("senha-atual-forte", "nova-senha-forte-123", "nova-senha-forte-123");
  expect(screen.getByText(/senha mestra trocada; tranque e destranque/)).toBeTruthy();
});

test("a new password longer than 128 characters is refused before the round trip", async () => {
  await fill("senha-atual-forte", "a".repeat(129), "a".repeat(129));
  expect(calls).toEqual([]);
  expect(screen.getByText("a senha mestra pode ter no máximo 128 caracteres", { selector: "[role=alert]" })).toBeTruthy();
});

test("a new password shorter than the vault's floor is refused before the round trip", async () => {
  await fill("senha-atual-forte", "abc", "abc");
  expect(calls).toEqual([]);
  expect(screen.getByText("a senha mestra precisa de ao menos 12 caracteres", { selector: "[role=alert]" })).toBeTruthy();
  expect(screen.getByLabelText("nova senha").getAttribute("aria-invalid")).toBe("true");
  expect(document.activeElement === screen.getByLabelText("nova senha")).toBe(true);
});

test("reusing the current password as the new one is refused", async () => {
  await fill("mesma-senha-forte-123", "mesma-senha-forte-123", "mesma-senha-forte-123");
  expect(calls).toEqual([]);
  expect(screen.getByText("a nova senha é igual à atual")).toBeTruthy();
});

test("a mismatch marks and focuses the confirmation field", async () => {
  await fill("senha-atual-forte", "nova-senha-forte-123", "outra-senha");
  const confirm = screen.getByLabelText("repita a nova senha");
  expect(confirm.getAttribute("aria-invalid")).toBe("true");
  expect(document.activeElement === confirm).toBe(true);
});

test("a wrong current password focuses that field so it can be retyped", async () => {
  response = () => Promise.reject("a senha atual nao confere");
  await fill("chute", "nova-senha-forte-123", "nova-senha-forte-123");
  expect(document.activeElement === screen.getByLabelText("senha atual")).toBe(true);
});

test("fields tell password managers which password is which", async () => {
  await fill("", "", "");
  expect(screen.getByLabelText("senha atual").getAttribute("autocomplete")).toBe("current-password");
  expect(screen.getByLabelText("nova senha").getAttribute("autocomplete")).toBe("new-password");
  expect(screen.getByLabelText("repita a nova senha").getAttribute("autocomplete")).toBe("new-password");
});

test("Caps Lock on while typing shows a hint that leaves on blur", async () => {
  await fill("", "", "");
  const current = screen.getByLabelText("senha atual");
  const press = createEvent.keyDown(current, { key: "A" });
  Object.defineProperty(press, "getModifierState", { value: (k: string) => k === "CapsLock" });
  fireEvent(current, press);
  expect(screen.getByText("Caps Lock está ativado")).toBeTruthy();
  fireEvent.blur(current);
  expect(screen.queryByText("Caps Lock está ativado")).toBeNull();
});

test("Escape closes the form, clears it and returns focus to the opener", async () => {
  await fill("senha-atual-forte", "nova-senha-forte-123", "outra-senha");
  fireEvent.keyDown(screen.getByLabelText("senha atual"), { key: "Escape" });
  expect(screen.queryByLabelText("senha atual")).toBeNull();
  await act(async () => {
    await new Promise((r) => requestAnimationFrame(() => r(null)));
  });
  const opener = screen.getByText("trocar senha mestra");
  expect(document.activeElement === opener).toBe(true);
  fireEvent.click(opener);
  expect((screen.getByLabelText("repita a nova senha") as HTMLInputElement).value).toBe("");
});
