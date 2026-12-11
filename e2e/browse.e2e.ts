import { expect, test } from "@playwright/test";
import { goTab, mockTauri } from "./mock";

const ALL_TABS = [
  "tasks", "notes", "clipboard", "agenda", "github", "gitlab", "steam", "status", "models",
  "weather", "map", "market", "system", "dev", "reads", "activity", "gmail", "gdrive", "contacts",
];
const day = new Date().toLocaleDateString("sv");
const task = (id: string, title: string) => ({ id, title, done: false, day, created_at: 1, updated_at: 1 });

const file = (id: string, name: string, kind: string, starred = false) => ({ id, name, kind, link: `https://docs.example.test/${id}`, modified: new Date().toISOString(), starred, editor: "", folder: "", size: 0 });

test("Tarefas: a busca filtra o dia e mostra quantas sobram", async ({ page }) => {
  await page.setViewportSize({ width: 420, height: 580 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await mockTauri(page, { fixed: { tasks_for_day: [task("t1", "Revisar o PR do filtro"), task("t2", "Enviar relatório semanal"), task("t3", "Marcar consulta de rotina")] } });
  await page.goto("/");
  await goTab(page, "Notas");
  await goTab(page, "Tarefas");
  await page.getByRole("searchbox", { name: "buscar tarefas" }).fill("relat");
  await expect(page.getByText("1 de 3").first()).toBeVisible();
  await page.waitForTimeout(800);
  await page.screenshot({ path: "docs/prints/app/159-tarefas-busca.png" });
});

test("Drive: grade de arquivos com a escolha lembrada", async ({ page }) => {
  await page.setViewportSize({ width: 420, height: 640 });
  await mockTauri(page, {
    hiddenTabs: [], knownTabs: ALL_TABS,
    fixed: {
      gdrive_list: { files: [file("d1", "Roadmap Q4 2026", "doc", true), file("d2", "Orçamento 2026", "sheet"), file("d3", "Apresentação trimestral", "slide"), file("d4", "Manual do usuário", "pdf")], next: "" },
      gdrive_quota: { used: 1_073_741_824, limit: 16_106_127_360 },
    },
  });
  await page.goto("/");
  await goTab(page, "Drive");
  await page.getByRole("button", { name: "grade" }).click();
  await expect(page.locator("[data-drive-file]")).toHaveCount(4);
  await page.reload();
  await goTab(page, "Drive");
  await expect(page.getByRole("button", { name: "grade" })).toHaveAttribute("aria-pressed", "true");
  await page.waitForTimeout(800);
  await page.screenshot({ path: "docs/prints/app/161-drive-grade.png" });
});
