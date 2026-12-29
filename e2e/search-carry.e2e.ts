import { expect, test } from "@playwright/test";
import { mockTauri } from "./mock";

const task = (id: string, title: string, extra: Record<string, unknown> = {}) => ({
  id,
  title,
  done: false,
  day: "2026-10-09",
  created_at: 1,
  updated_at: 1,
  ...extra,
});

test("the global search carries the query into the Tasks search field", async ({ page }) => {
  await mockTauri(page, {
    fixed: {
      tasks_for_day: [
        task("t1", "Revisar o PR do filtro de relatórios"),
        task("t3", "Enviar relatório semanal"),
        task("t4", "Daily"),
      ],
      tasks_range: [],
    },
  });
  await page.goto("/");
  await expect(page.getByRole("tab", { name: "Tarefas" })).toHaveAttribute("aria-selected", "true");

  await page.keyboard.press("ControlOrMeta+K");
  await page.getByRole("searchbox", { name: "busca global" }).fill("relat");
  await page
    .getByRole("dialog", { name: "busca global" })
    .getByRole("button", { name: "Revisar o PR do filtro de relatórios", exact: true })
    .click();

  const search = page.getByRole("searchbox", { name: "buscar tarefas" });
  await expect(page.getByRole("tab", { name: "Tarefas" })).toHaveAttribute("aria-selected", "true");
  await expect(search).toHaveValue("relat");
  // Scoped to the tab: the closed search still fades over it for a moment.
  await expect(page.getByRole("tabpanel").getByText("Enviar relatório semanal")).toBeVisible();
  await expect(page.getByText("Daily", { exact: true })).toHaveCount(0);

  await search.press("Escape");
  await expect(search).toHaveValue("");
  await expect(page.getByText("Daily", { exact: true })).toBeVisible();
});
