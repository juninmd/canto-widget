import { afterEach, expect, mock, test } from "bun:test";
import { act } from "react";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";

let biometrics: unknown = null;
let wrongPassword = false;
let biometricFails = false;
let failedCount = 0;
const calls: string[] = [];
mock.module("@tauri-apps/api/core", () => ({
  invoke: (cmd: string) => {
    calls.push(cmd);
    if (cmd === "vault_unlock" && wrongPassword) return Promise.reject("senha incorreta");
    if (cmd === "unlock_failed_count") return Promise.resolve(failedCount);
    if (cmd === "biometric_unlock" && biometricFails) return Promise.reject("cancelado pelo usuário");
    return Promise.resolve(cmd === "biometric_status" ? biometrics : null);
  },
}));

const { default: Lock } = await import("./Lock");

afterEach(() => {
  cleanup();
  biometrics = null;
  wrongPassword = false;
  biometricFails = false;
  failedCount = 0;
  calls.length = 0;
});

test("password stays hidden until the user asks to see it", () => {
  render(<Lock exists onOpen={() => {}} />);
  const field = screen.getByLabelText("senha mestra") as HTMLInputElement;
  expect(field.type).toBe("password");
  fireEvent.click(screen.getByLabelText("mostrar senha"));
  expect(field.type).toBe("text");
});

test("creating a vault shows the password requirement outside the placeholder", () => {
  render(<Lock exists={false} onOpen={() => {}} />);
  expect(screen.getByText("de 4 a 128 caracteres")).toBeTruthy();
});

test("creating a vault accepts 4-char and 24-char passwords and rejects 3 or 129 chars", async () => {
  let opened = 0;
  render(<Lock exists={false} onOpen={() => { opened += 1; }} />);
  const pass = screen.getByLabelText("senha mestra");
  const confirm = screen.getByLabelText("repita a senha");
  const submit = screen.getByRole("button", { name: "Criar cofre" });

  fireEvent.change(pass, { target: { value: "abc" } });
  fireEvent.change(confirm, { target: { value: "abc" } });
  fireEvent.click(submit);
  expect(screen.getByRole("alert").textContent).toBe("a senha mestra precisa de ao menos 4 caracteres");
  expect(calls).toEqual([]);

  fireEvent.change(pass, { target: { value: "a".repeat(129) } });
  fireEvent.change(confirm, { target: { value: "a".repeat(129) } });
  fireEvent.click(submit);
  expect(screen.getByRole("alert").textContent).toBe("a senha mestra pode ter no máximo 128 caracteres");
  expect(calls).toEqual([]);

  fireEvent.change(pass, { target: { value: "1234" } });
  fireEvent.change(confirm, { target: { value: "1234" } });
  await act(async () => {
    fireEvent.click(submit);
  });
  expect(calls).toEqual(["vault_create"]);
  expect(opened).toBe(1);

  fireEvent.change(pass, { target: { value: "minha-frase-secreta-2026" } });
  fireEvent.change(confirm, { target: { value: "minha-frase-secreta-2026" } });
  await act(async () => {
    fireEvent.click(submit);
  });
  expect(calls).toEqual(["vault_create", "vault_create"]);
  expect(opened).toBe(2);
});

test("mismatched passwords explain how to fix it", () => {
  render(<Lock exists={false} onOpen={() => {}} />);
  fireEvent.change(screen.getByLabelText("senha mestra"), { target: { value: "1234" } });
  fireEvent.change(screen.getByLabelText("repita a senha"), { target: { value: "4321" } });
  fireEvent.click(screen.getByRole("button", { name: "Criar cofre" }));
  expect(screen.getByRole("alert").textContent).toContain("mesma senha");
  const again = screen.getByLabelText("repita a senha");
  expect(document.activeElement === again).toBe(true);
  expect(again.getAttribute("aria-describedby")).toBe(screen.getByRole("alert").id);
  expect(again.getAttribute("aria-invalid")).toBe("true");
  expect(screen.getByLabelText("senha mestra").getAttribute("aria-invalid")).toBeNull();
});

test("a cancelled biometric unlock shows the error without marking the empty password field invalid", async () => {
  biometrics = { available: true, enabled: true, name: "Windows Hello" };
  biometricFails = true;
  await act(async () => {
    render(<Lock exists onOpen={() => {}} />);
  });
  await act(async () => {
    fireEvent.click(screen.getByRole("button", { name: "Destrancar com Windows Hello" }));
  });
  expect(screen.getByRole("alert").textContent).toContain("cancelado");
  const field = screen.getByLabelText("senha mestra");
  expect(field.getAttribute("aria-invalid")).toBeNull();
  expect(field.getAttribute("aria-describedby")).toBeNull();
});

test("a wrong password puts the focus back on the field, selected, and marks it invalid", async () => {
  wrongPassword = true;
  render(<Lock exists onOpen={() => {}} />);
  const field = screen.getByLabelText("senha mestra") as HTMLInputElement;
  fireEvent.change(field, { target: { value: "errada" } });
  (screen.getByRole("button", { name: "Destrancar" }) as HTMLButtonElement).focus();
  await act(async () => {
    fireEvent.submit(field.form!);
  });
  expect(screen.getByRole("alert").textContent).toContain("senha incorreta");
  expect(document.activeElement === field).toBe(true);
  expect([field.selectionStart, field.selectionEnd]).toEqual([0, "errada".length]);
  expect(field.getAttribute("aria-invalid")).toBe("true");
});

test("with Windows Hello enabled, a button unlocks without typing the password", async () => {
  biometrics = { available: true, enabled: true, name: "Windows Hello" };
  let opened = false;
  await act(async () => {
    render(<Lock exists onOpen={() => { opened = true; }} />);
  });
  await act(async () => {
    fireEvent.click(screen.getByRole("button", { name: "Destrancar com Windows Hello" }));
  });
  expect(calls).toContain("biometric_unlock");
  expect(opened).toBe(true);
});

test("biometrics available but not enabled doesn't offer the button", async () => {
  biometrics = { available: true, enabled: false, name: "Windows Hello" };
  await act(async () => {
    render(<Lock exists onOpen={() => {}} />);
  });
  expect(screen.queryByRole("button", { name: /Windows Hello/ })).toBeNull();
});

test("the lock screen reports refused attempts since the last access, by text", async () => {
  failedCount = 4;
  render(<Lock exists onOpen={() => {}} />);
  expect((await screen.findByRole("status")).textContent).toBe("4 tentativas falhas desde o último acesso");
});

test("with no refused attempts the lock screen says nothing", async () => {
  render(<Lock exists onOpen={() => {}} />);
  await act(async () => {});
  expect(screen.queryByRole("status")).toBeNull();
});

test("a first run can go without a password, after reading what that means", async () => {
  let created = false;
  render(<Lock exists={false} onOpen={(just) => { created = just === true; }} />);
  expect(screen.getByText(/nunca tranca/)).toBeTruthy();
  await act(async () => void fireEvent.click(screen.getByRole("button", { name: "Usar sem senha" })));
  expect(calls).toEqual(["vault_create"]);
  expect(created).toBe(true);
});

test("a locked vault never offers to go without its password", () => {
  render(<Lock exists onOpen={() => {}} />);
  expect(screen.queryByText("Usar sem senha") === null).toBe(true);
});
