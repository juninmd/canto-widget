import { expect, test } from "@playwright/test";
import { mockTauri } from "./mock";

test("a palette action comes back under Recentes on the next open", async ({ page }) => {
  await mockTauri(page);
  await page.goto("/");
  await expect(page.getByRole("tab", { name: "Tarefas" })).toBeVisible();
  await page.keyboard.press("Control+Shift+P");
  const input = page.getByRole("combobox", { name: "paleta de comandos" });
  await input.fill("ir para notas");
  await page.keyboard.press("Enter");
  await expect(page.getByRole("tab", { name: "Notas" })).toHaveAttribute("aria-selected", "true");
  await page.keyboard.press("Control+Shift+P");
  await expect(page.getByText("Recentes")).toBeVisible();
  await expect(page.getByRole("option").first()).toContainText("Ir para Notas");
  expect(await page.evaluate(() => localStorage.getItem("canto.palette.recent"))).toBe('["tab.notes"]');
});
