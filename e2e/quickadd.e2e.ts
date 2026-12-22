import { expect, test, type Page } from "@playwright/test";
import { goTab, mockTauri } from "./mock";

test.use({ deviceScaleFactor: 2 });
// Monday, so "quinta" is always the 24th in the print.
const NOW = new Date(2026, 11, 21, 9, 12);

async function start(page: Page) {
  await page.clock.setFixedTime(NOW);
  await mockTauri(page);
  await page.addInitScript(() => {
    const tauri = (window as unknown as { __TAURI_INTERNALS__: { invoke: (cmd: string, args?: Record<string, unknown>) => Promise<unknown> } }).__TAURI_INTERNALS__;
    const answer = tauri.invoke;
    const timed = { id: "r1", title: "Revisar relatório trimestral", done: false, day: "2026-12-21", hora: "10:30", created_at: 1, updated_at: 1 };
    tauri.invoke = async (cmd, args = {}) => {
      if (cmd === "agenda_today") throw "sign in to Google to see the agenda";
      const reply = await answer(cmd, args);
      return cmd === "tasks_for_day" && args.day === timed.day ? [timed, ...(reply as unknown[])] : reply;
    };
  });
  await page.goto("/");
}

test("a task typed for another day leaves the list and a toast says where it went", async ({ page }) => {
  await start(page);
  const field = page.getByPlaceholder(/nova tarefa/);
  await field.fill("Segunda via do boleto");
  await field.press("Enter");
  await expect(page.getByText("Segunda via do boleto", { exact: true }).first()).toBeVisible();
  await field.fill("Buscar encomenda na quinta-feira");
  await field.press("Enter");
  await expect(page.getByText("Tarefa criada para qui., 24/12")).toBeVisible();
  await expect(page.getByText("Buscar encomenda")).toHaveCount(0);
  await page.screenshot({ path: "docs/prints/app/168-tarefa-outro-dia.png", animations: "disabled" });
});

test("without a Google account a day with timed tasks offers Ajustes, not a red error", async ({ page }) => {
  await start(page);
  await goTab(page, "Agenda");
  await expect(page.getByText("Conecte sua conta Google para ver a agenda aqui.")).toBeVisible();
  await expect(page.getByText("Revisar relatório trimestral").first()).toBeVisible();
  await expect(page.getByRole("button", { name: "tentar de novo" })).toHaveCount(0);
  await page.screenshot({ path: "docs/prints/app/169-agenda-sem-google.png", animations: "disabled" });
  await page.getByRole("button", { name: "Abrir Ajustes" }).click();
  await expect(page.getByRole("tab", { name: "Ajustes" })).toHaveAttribute("aria-selected", "true");
});
