import { expect, test, type Page } from "@playwright/test";
import { calls, goSettings, goTab, mockTauri } from "./mock";

const CHANGED = { biometricDisabled: false, pending: false };

/** The vault answers like Rust: it has a password until a change without a new one. */
async function vault(page: Page, start: { exists: boolean; passwordless: boolean }) {
  await mockTauri(page, { fixed: { vault_change_password: CHANGED } });
  await page.addInitScript((s) => {
    const w = window as unknown as { __TAURI_INTERNALS__: { invoke: (cmd: string, args?: unknown) => Promise<unknown> } };
    const base = w.__TAURI_INTERNALS__.invoke;
    const now = { ...s, unlocked: s.exists };
    w.__TAURI_INTERNALS__.invoke = async (cmd, args) => {
      if (cmd === "vault_status") return { ...now };
      const password = args as { password?: string | null; newPassword?: string | null } | undefined;
      if (cmd === "vault_create") Object.assign(now, { exists: true, unlocked: true, passwordless: password?.password === null });
      if (cmd === "vault_change_password") now.passwordless = password?.newPassword === null;
      return base(cmd, args);
    };
  }, start);
  await page.goto("/");
}

const lockButton = (page: Page) => page.getByRole("button", { name: "trancar", exact: true });

test("first run: without a password the app opens with nothing to lock", async ({ page }) => {
  await vault(page, { exists: false, passwordless: false });
  await page.getByRole("button", { name: "Usar sem senha" }).click();
  await expect(page.getByRole("tab", { name: "Tarefas" })).toBeVisible();
  await expect(lockButton(page)).toHaveCount(0);
  expect((await calls(page)).filter((c) => c.cmd === "vault_create")).toEqual([{ cmd: "vault_create", args: { password: null } }]);
  await page.keyboard.press("Alt+l");
  expect((await calls(page)).filter((c) => c.cmd === "vault_lock")).toEqual([]);
});

test("settings: the lock button leaves with the password and comes back with a new one", async ({ page }) => {
  await vault(page, { exists: true, passwordless: false });
  await expect(lockButton(page)).toBeVisible();
  await goTab(page, "Ajustes");
  await goSettings(page, "Cofre", "Segurança");
  await page.getByRole("button", { name: "usar sem senha" }).click();
  await page.getByLabel("senha atual").fill("senha-atual-1");
  await page.getByRole("button", { name: "remover a senha" }).click();
  await expect(page.getByText(/Este cofre está sem senha/)).toBeVisible();
  await expect(lockButton(page)).toHaveCount(0);

  await page.getByRole("button", { name: "criar senha mestra" }).click();
  await page.getByLabel("nova senha", { exact: true }).fill("senha-nova-22");
  await page.getByLabel("repita a nova senha").fill("senha-nova-22");
  await page.getByRole("button", { name: "criar senha", exact: true }).click();
  await expect(lockButton(page)).toBeVisible();
});
