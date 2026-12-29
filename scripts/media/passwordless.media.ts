import { test, type Page } from "@playwright/test";
import { goSettings } from "../../e2e/mock";
import { fullScene, openTab } from "./scene";
import { settle } from "./stage";

async function answer(page: Page, status: { exists: boolean; unlocked: boolean; passwordless: boolean }) {
  await page.addInitScript((s) => {
    const w = window as unknown as { __TAURI_INTERNALS__: { invoke: (cmd: string, args?: unknown) => Promise<unknown> } };
    const base = w.__TAURI_INTERNALS__.invoke;
    w.__TAURI_INTERNALS__.invoke = async (cmd, args) => (cmd === "vault_status" ? s : base(cmd, args));
  }, status);
}

async function save(page: Page, name: string) {
  await settle(page, 900);
  await page.screenshot({ path: `docs/prints/${name}.png`, omitBackground: true, animations: "disabled" });
}

test("first run: with or without a password", async ({ browser }) => {
  const page = await fullScene(browser, { before: (p) => answer(p, { exists: false, unlocked: false, passwordless: false }) });
  await save(page, "211-criar-sem-senha");
});

test("settings: what is given up without a password", async ({ browser }) => {
  const page = await fullScene(browser);
  await openTab(page, "Ajustes");
  await goSettings(page, "Cofre", "Segurança");
  await page.getByRole("button", { name: "usar sem senha" }).click();
  await page.getByRole("button", { name: "cancelar" }).scrollIntoViewIfNeeded();
  await save(page, "212-remover-senha");
});

test("settings: a vault without a password", async ({ browser }) => {
  const page = await fullScene(browser, { before: (p) => answer(p, { exists: true, unlocked: true, passwordless: true }) });
  await openTab(page, "Ajustes");
  await goSettings(page, "Cofre", "Segurança");
  await save(page, "213-cofre-sem-senha");
});
