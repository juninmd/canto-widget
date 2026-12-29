import { afterEach, beforeEach, expect, mock, test } from "bun:test";
import { act } from "react";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";

let calls: { cmd: string; args?: unknown }[] = [];
let passwordless = false;
let refusal = "";

mock.module("@tauri-apps/api/core", () => ({
  invoke: (cmd: string, args?: unknown) => {
    calls.push({ cmd, args });
    if (cmd === "vault_status") return Promise.resolve({ exists: true, unlocked: true, passwordless });
    if (cmd === "vault_change_password") {
      if (refusal) return Promise.reject(refusal);
      passwordless = (args as { newPassword: string | null }).newPassword === null;
      return Promise.resolve({ biometricDisabled: false, pending: false });
    }
    if (cmd === "autolock_get") return Promise.resolve(15);
    if (cmd === "biometric_status") return Promise.resolve({ available: true, enabled: false, name: "Windows Hello" });
    return Promise.resolve(null);
  },
}));

const { default: SecuritySection } = await import("./SecuritySection");
const { default: BackupSection } = await import("./BackupSection");
const { ToastProvider } = await import("../../lib/toast");

async function mount(section = <SecuritySection onError={() => {}} />) {
  render(<ToastProvider>{section}</ToastProvider>);
  await act(async () => {});
}

const changes = () => calls.filter((c) => c.cmd === "vault_change_password").map((c) => c.args);

beforeEach(() => {
  calls = [];
  passwordless = false;
  refusal = "";
});

afterEach(cleanup);

test("removing says what is given up and only goes ahead with the current password", async () => {
  await mount();
  fireEvent.click(screen.getByText("usar sem senha"));
  expect(screen.getByText(/pode usar as contas conectadas/)).toBeTruthy();
  const submit = screen.getByText("remover a senha") as HTMLButtonElement;
  expect(submit.disabled).toBe(true);
  fireEvent.change(screen.getByLabelText("senha atual"), { target: { value: "senha-atual" } });
  await act(async () => void fireEvent.click(submit));
  expect(changes()).toEqual([{ currentPassword: "senha-atual", newPassword: null }]);
});

test("without a password the lock settings give way to creating one", async () => {
  passwordless = true;
  await mount();
  expect(screen.getByText(/Este cofre está sem senha/)).toBeTruthy();
  expect(screen.queryByLabelText(/trancar sozinho após/) === null).toBe(true);
  expect(screen.queryByText("destrancar com Windows Hello") === null).toBe(true);

  fireEvent.click(screen.getByText("criar senha mestra"));
  expect(screen.queryByLabelText("senha atual") === null).toBe(true);
  fireEvent.change(screen.getByLabelText("nova senha"), { target: { value: "senha-nova" } });
  fireEvent.change(screen.getByLabelText("repita a nova senha"), { target: { value: "senha-nova" } });
  await act(async () => void fireEvent.click(screen.getByText("criar senha")));
  expect(changes()).toEqual([{ currentPassword: null, newPassword: "senha-nova" }]);
  expect(screen.getByLabelText(/trancar sozinho após/)).toBeTruthy();
});

test("a refusal stays next to the field and the vault keeps its password", async () => {
  refusal = "a senha atual não confere";
  await mount();
  fireEvent.click(screen.getByText("usar sem senha"));
  fireEvent.change(screen.getByLabelText("senha atual"), { target: { value: "errada" } });
  await act(async () => void fireEvent.click(screen.getByText("remover a senha")));
  expect(screen.getByText("a senha atual não confere").getAttribute("role")).toBe("alert");
  expect(screen.queryByText(/Este cofre está sem senha/) === null).toBe(true);
});

test("a backup that only this computer could open isn't offered", async () => {
  passwordless = true;
  await mount(<BackupSection onError={() => {}} />);
  expect((screen.getByText("exportar") as HTMLButtonElement).disabled).toBe(true);
  expect(screen.getByText(/ele só abriria neste computador/)).toBeTruthy();
});
