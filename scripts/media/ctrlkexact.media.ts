import { expect, test, type Page } from "@playwright/test";
import { fullScene, openTab } from "./scene";
import { settle } from "./stage";

const SHOT = process.env.CANTO_SHOT ?? "after";
const DIR = "docs/evidence/ctrlk-exact-items";

async function openSearch(page: Page, query: string) {
  await page.keyboard.press("ControlOrMeta+K");
  const dialog = page.getByRole("dialog", { name: "busca global" });
  await dialog.waitFor();
  await settle(page, 300);
  await dialog.getByRole("searchbox", { name: "busca global" }).fill(query);
  await settle(page, 900);
  return dialog;
}

async function shot(page: Page, name: string) {
  await page.screenshot({ path: `${DIR}/${name}.png`, omitBackground: true, animations: "disabled" });
}

test("Ctrl+K contact result opens that contact", async ({ browser }) => {
  const page = await fullScene(browser, { fixed: { clip_list: { items: [], max_pinned: 100 } } });
  await openTab(page, "Tarefas", 600);
  const dialog = await openSearch(page, "Álvaro");
  await dialog.getByRole("button", { name: "Álvaro Teixeira", exact: true }).waitFor();
  await settle(page, 300);
  await page.keyboard.press("Enter");
  await expect(page.getByRole("tab", { name: "Contatos" })).toHaveAttribute("aria-selected", "true");
  const row = page.locator('[data-contact="c2"]');
  if (SHOT === "after") {
    await expect(row.locator("button[aria-expanded]")).toHaveAttribute("aria-expanded", "true");
    await expect(row).toContainText("alvaro@example.com");
  } else {
    await expect(row.locator("button[aria-expanded]")).toHaveAttribute("aria-expanded", "false");
  }
  await settle(page, 700);
  await page.waitForTimeout(300);
  await shot(page, SHOT);
  await page.context().close();
});

test("Ctrl+K Gmail result selects that exact mail", async ({ browser }) => {
  const page = await fullScene(browser, { fixed: { clip_list: { items: [], max_pinned: 100 } } });
  await openTab(page, "Tarefas", 600);
  const dialog = await openSearch(page, "fatura");
  await dialog.getByRole("button", { name: "Fatura de outubro fechada: R$ 1.284,90", exact: true }).waitFor();
  await settle(page, 300);
  await page.keyboard.press("Enter");
  await expect(page.getByRole("tab", { name: "Gmail" })).toHaveAttribute("aria-selected", "true");
  const row = page.locator('[data-gmail-mail="m2"]');
  await row.waitFor();
  if (SHOT === "after") {
    await expect(row).toHaveAttribute("data-selected", "true");
    await expect(page.getByLabel("1 selecionado")).toBeVisible();
  } else {
    await expect(row).not.toHaveAttribute("data-selected", "true");
  }
  await settle(page, 700);
  await page.waitForTimeout(300);
  await shot(page, `${SHOT}-gmail`);
  await page.context().close();
});
