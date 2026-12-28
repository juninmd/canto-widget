import { expect, test, type Page } from "@playwright/test";
import { goSettings, goTab, mockTauri } from "./mock";
import { ALL_TAB_IDS, GOOGLE_FIXED } from "./wave1Fixtures";

test.use({ viewport: { width: 420, height: 580 } });

test.beforeEach(async ({ page }) => {
  await mockTauri(page, { hiddenTabs: [], knownTabs: ALL_TAB_IDS, fixed: GOOGLE_FIXED });
  await page.goto("/");
  await goTab(page, "Ajustes");
});

const row = (page: Page) => page.getByRole("tablist", { name: "Seções dos ajustes" });

test("Settings open in tabs that fit the window, and the last page is remembered", async ({ page }) => {
  await expect(row(page).getByRole("tab", { name: "Visual" })).toHaveAttribute("aria-selected", "true");
  expect(await row(page).evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(true);
  await expect(page.getByRole("group", { name: "Lembretes" })).toHaveCount(0);

  await goSettings(page, "Avisos", "Foco");
  await expect(page.getByRole("group", { name: "Não perturbe" }).first()).toBeVisible();
  await expect(page.getByRole("group", { name: "Lembretes" })).toHaveCount(0);

  await page.reload();
  await goTab(page, "Ajustes");
  await expect(row(page).getByRole("tab", { name: "Avisos" })).toHaveAttribute("aria-selected", "true");
  await expect(page.getByRole("group", { name: "Não perturbe" }).first()).toBeVisible();
});

test("the arrows walk the tabs, and changing tab goes back to the top", async ({ page }) => {
  const scroller = page.locator("[data-settings-search]").locator("..");
  await scroller.evaluate((el) => (el.scrollTop = el.scrollHeight));
  await row(page).getByRole("tab", { name: "Visual" }).focus();
  await page.keyboard.press("ArrowRight");
  await expect(row(page).getByRole("tab", { name: "Abas" })).toBeFocused();
  await expect(page.getByRole("group", { name: "Abas visíveis" })).toBeVisible();
  expect(await scroller.evaluate((el) => el.scrollTop)).toBe(0);
  await expect(page.getByRole("searchbox", { name: "buscar ajuste" })).toBeInViewport();
});

test("Settings search looks in every tab, leads to the page found and clears with Esc", async ({ page }) => {
  const box = page.getByRole("searchbox", { name: "buscar ajuste" });
  await box.focus();
  await box.fill("senha");
  await expect(page.getByRole("group", { name: "Segurança" })).toBeVisible();
  await expect(page.getByRole("group", { name: "Tema" })).toHaveCount(0);
  await expect(row(page)).toHaveCount(0);
  await expect(box).toBeFocused();

  await page.keyboard.press("Escape");
  await expect(box).toHaveValue("");
  await expect(box).toBeFocused();
  await expect(page.getByRole("group", { name: "Tema" })).toBeVisible();

  await box.fill("senha");
  await page.getByRole("button", { name: "Cofre › Segurança" }).click();
  await expect(box).toHaveValue("");
  await expect(row(page).getByRole("tab", { name: "Cofre" })).toBeFocused();

  await box.fill("nao existe");
  await expect(page.locator("[data-settings-search]").getByRole("status")).toHaveText("nenhum ajuste encontrado para “nao existe”");
  await page.getByRole("button", { name: "limpar busca" }).click();
  await expect(box).toHaveValue("");
  await expect(box).toBeFocused();
});

test("the new-version notice interval is chosen in Updates and remembered", async ({ page }) => {
  await page.getByRole("searchbox", { name: "buscar ajuste" }).fill("atualiza");
  const select = page.getByLabel("Avisar quando houver nova versão");
  await expect(select).toHaveValue("6");
  await select.selectOption("0");
  expect(await page.evaluate(() => localStorage.getItem("canto.updateNoticeHours"))).toBe("0");
  await select.selectOption("12");
  await expect(select).toHaveValue("12");
});
