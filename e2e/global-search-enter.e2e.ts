import { expect, test } from "@playwright/test";
import { mockTauri } from "./mock";

const task = (id: string, title: string) => ({
  id,
  title,
  done: false,
  day: "2026-10-09",
  created_at: 1,
  updated_at: 1,
});

test("Enter opens the first result's exact item and matching rows are highlighted", async ({ page }) => {
  await mockTauri(page, {
    fixed: {
      tasks_for_day: [task("t1", "Revisar o PR do filtro de relatórios"), task("t3", "Enviar relatório semanal"), task("t4", "Daily")],
      tasks_range: [],
    },
  });
  await page.goto("/");
  await expect(page.getByRole("tab", { name: "Tarefas" })).toHaveAttribute("aria-selected", "true");
  await page.keyboard.press("ControlOrMeta+K");
  const search = page.getByRole("searchbox", { name: "busca global" });
  await search.fill("relat");
  const dialog = page.getByRole("dialog", { name: "busca global" });
  await expect(dialog.locator("mark").first()).toBeVisible();
  await expect(dialog.getByText("↑↓ escolhe um resultado, Enter abre, Esc fecha")).toBeVisible();
  await search.press("Enter");
  await expect(page.getByRole("dialog", { name: "busca global" })).toHaveCount(0);
  await expect(page.getByRole("tab", { name: "Tarefas" })).toHaveAttribute("aria-selected", "true");
  await expect(page.locator('[data-task-details="t1"]')).toBeVisible();
  await expect(page.getByRole("searchbox", { name: "buscar tarefas" })).toHaveValue("");
});

test("Enter with no results keeps the overlay open without navigating", async ({ page }) => {
  await mockTauri(page);
  await page.goto("/");
  await expect(page.getByRole("tab", { name: "Tarefas" })).toHaveAttribute("aria-selected", "true");
  await page.keyboard.press("ControlOrMeta+K");
  const dialog = page.getByRole("dialog", { name: "busca global" });
  await dialog.getByRole("searchbox", { name: "busca global" }).fill("zzzznaoexiste");
  await expect(dialog.getByRole("status")).toHaveText("nada encontrado");
  await page.keyboard.press("Enter");
  await expect(dialog).toBeVisible();
  await expect(page.getByRole("tab", { name: "Tarefas" })).toHaveAttribute("aria-selected", "true");
});
