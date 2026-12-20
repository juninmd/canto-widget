import { expect, test } from "@playwright/test";
import { goTab, mockTauri } from "./mock";
import { ALL_TAB_IDS, GOOGLE_FIXED } from "./wave1Fixtures";

test.use({ viewport: { width: 420, height: 580 } });

test.beforeEach(async ({ page }) => {
  await mockTauri(page, { hiddenTabs: [], knownTabs: ALL_TAB_IDS, fixed: GOOGLE_FIXED });
  await page.goto("/");
  await goTab(page, "Ajustes");
});

test("Settings accordion groups expand and collapse, remembering the state", async ({ page }) => {
  const appearance = page.getByRole("button", { name: "Aparência", exact: true });
  const notifications = page.getByRole("button", { name: "Notificações", exact: true });
  await expect(appearance).toHaveAttribute("aria-expanded", "true");
  await expect(notifications).toHaveAttribute("aria-expanded", "false");
  await expect(page.getByRole("group", { name: "Lembretes" })).toHaveCount(0);

  await notifications.click();
  await expect(notifications).toHaveAttribute("aria-expanded", "true");
  await expect(page.getByRole("group", { name: "Lembretes" })).toBeVisible();
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem("canto.settingsGroups") ?? "[]"))).toEqual(["appearance", "notifications"]);

  await notifications.click();
  await expect(notifications).toHaveAttribute("aria-expanded", "false");
  await page.reload();
  await goTab(page, "Ajustes");
  await expect(page.getByRole("button", { name: "Notificações", exact: true })).toHaveAttribute("aria-expanded", "false");
  await expect(page.getByRole("group", { name: "Lembretes" })).toHaveCount(0);
});

test("Settings search filters groups, clears with Esc and keeps focus in the field", async ({ page }) => {
  const box = page.getByRole("searchbox", { name: "buscar ajuste" });
  await box.focus();
  await box.fill("senha");
  await expect(page.getByRole("button", { name: "Privacidade e segurança", exact: true })).toHaveAttribute("aria-expanded", "true");
  await expect(page.getByRole("group", { name: "Segurança" })).toBeVisible();
  await expect(page.getByRole("group", { name: "Tema" })).toHaveCount(0);
  await expect(box).toBeFocused();

  await page.keyboard.press("Escape");
  await expect(box).toHaveValue("");
  await expect(box).toBeFocused();
  await expect(page.getByRole("group", { name: "Tema" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Aparência", exact: true })).toHaveAttribute("aria-expanded", "true");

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
