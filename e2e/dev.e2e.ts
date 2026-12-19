import { expect, test } from "@playwright/test";
import { goTab, mockTauri } from "./mock";
import { ALL_TAB_IDS, DEV_FIXED } from "./wave1Fixtures";

const SUBTABS = ["Portas", "Docker", "Git", "Utilitários", "Agenda"];

test.use({ viewport: { width: 420, height: 580 } });

test.beforeEach(async ({ page }) => {
  await mockTauri(page, { hiddenTabs: [], knownTabs: ALL_TAB_IDS, fixed: DEV_FIXED });
  await page.goto("/");
  await goTab(page, "Dev");
});

test("Dev shows all five sub-tabs and their panes", async ({ page }) => {
  const root = page.locator("[data-dev-tab]");
  const subs = page.getByRole("tablist", { name: "Seções de desenvolvimento" });
  await expect(subs.getByRole("tab", { name: "Portas", exact: true })).toBeVisible();
  for (const name of SUBTABS) await expect(subs.getByRole("tab", { name, exact: true })).toBeVisible();
  await expect(root).toHaveAttribute("data-dev-tab", "ports");
  await expect(page.getByLabel("Buscar porta, processo ou PID")).toBeVisible();

  await subs.getByRole("tab", { name: "Docker", exact: true }).click();
  await expect(root).toHaveAttribute("data-dev-tab", "docker");
  await expect(page.getByRole("tab", { name: "Containers" })).toBeVisible();

  await subs.getByRole("tab", { name: "Git", exact: true }).click();
  await expect(root).toHaveAttribute("data-dev-tab", "git");
  await expect(page.getByLabel("Repositório ou branch")).toBeVisible();

  await subs.getByRole("tab", { name: "Utilitários", exact: true }).click();
  await expect(root).toHaveAttribute("data-dev-tab", "tools");
  await expect(page.getByRole("tab", { name: "JSON", exact: true })).toBeVisible();

  await subs.getByRole("tab", { name: "Agenda", exact: true }).click();
  await expect(root).toHaveAttribute("data-dev-tab", "cron");
  await expect(page.getByText("Backup do banco")).toBeVisible();
});

test("Dev sub-tabs support arrow, Home and End keyboard navigation", async ({ page }) => {
  const subs = page.getByRole("tablist", { name: "Seções de desenvolvimento" });
  const first = subs.getByRole("tab", { name: "Portas", exact: true });
  const docker = subs.getByRole("tab", { name: "Docker", exact: true });
  const agenda = subs.getByRole("tab", { name: "Agenda", exact: true });
  await first.focus();
  await page.keyboard.press("ArrowRight");
  await expect(docker).toHaveAttribute("aria-selected", "true");
  await expect(docker).toBeFocused();

  await page.keyboard.press("End");
  await expect(agenda).toHaveAttribute("aria-selected", "true");
  await expect(agenda).toBeFocused();

  await page.keyboard.press("Home");
  await expect(first).toHaveAttribute("aria-selected", "true");
  await expect(first).toBeFocused();

  await page.keyboard.press("ArrowLeft");
  await expect(agenda).toHaveAttribute("aria-selected", "true");
  await expect(page.locator("[data-dev-tab]")).toHaveAttribute("data-dev-tab", "cron");
});
