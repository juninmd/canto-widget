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

test("every task search result shows why it matched", async ({ page }) => {
  await mockTauri(page, {
    fixed: {
      tasks_for_day: [
        task("t1", "Revisar o PR do filtro de relatórios"),
        task("t2", "Responder o time sobre a estimativa da migração", {
          subtasks: [
            { id: "s1", title: "Enviar relatório de custos", done: false },
            { id: "s2", title: "Levantar as tabelas afetadas", done: true },
          ],
        }),
        task("t3", "Enviar relatório semanal"),
        task("t6", "Marcar consulta de rotina", { context: { kind: "app", name: "Relatórios" } }),
        task("t4", "Daily"),
      ],
      tasks_range: [],
    },
  });
  await page.goto("/");
  const search = page.getByRole("searchbox", { name: "buscar tarefas" });

  await search.fill("relat");
  await expect(page.getByText("Daily", { exact: true })).toHaveCount(0);
  await expect(page.getByRole("checkbox", { name: "Revisar o PR do filtro de relatórios" })).toBeVisible();
  await expect(page.getByRole("checkbox", { name: "Responder o time sobre a estimativa da migração" })).toBeVisible();
  await expect(page.getByRole("checkbox", { name: "Enviar relatório semanal" })).toBeVisible();
  await expect(page.getByRole("checkbox", { name: "Marcar consulta de rotina" })).toBeVisible();

  expect((await page.locator("mark").allTextContents()).map((text) => text.toLowerCase())).toEqual([
    "relat",
    "relat",
    "relat",
    "relat",
  ]);
  await expect(page.getByText("subtarefa:")).toBeVisible();
  await expect(page.getByText("contexto:")).toBeVisible();
  await expect(page.getByText("Enviar relatório de custos")).toBeVisible();

  const t1Row = page.locator("li", { has: page.getByRole("checkbox", { name: "Revisar o PR do filtro de relatórios" }) });
  const t3Row = page.locator("li", { has: page.getByRole("checkbox", { name: "Enviar relatório semanal" }) });
  await expect(t1Row.getByText("subtarefa:")).toHaveCount(0);
  await expect(t3Row.getByText("contexto:")).toHaveCount(0);

  await search.fill("relatorio");
  expect((await page.locator("mark").allTextContents()).map((text) => text.toLowerCase())).toEqual([
    "relatório",
    "relatório",
    "relatório",
    "relatório",
  ]);
  await expect(page.getByRole("checkbox", { name: "Responder o time sobre a estimativa da migração" })).toBeVisible();

  await search.press("Escape");
  await expect(page.getByText("Daily", { exact: true })).toBeVisible();
  await expect(page.locator("mark")).toHaveCount(0);
  await expect(page.getByText("subtarefa:")).toHaveCount(0);
  await expect(page.getByText("contexto:")).toHaveCount(0);

  await page.keyboard.press("ControlOrMeta+K");
  await page.getByRole("searchbox", { name: "busca global" }).fill("relat");
  const result = page
    .getByRole("dialog", { name: "busca global" })
    .getByRole("button", { name: "Revisar o PR do filtro de relatórios", exact: true });
  await expect(result).toBeVisible();
  const callsBefore = await page.evaluate(() =>
    ((window as unknown as { __E2E_CALLS__: { cmd: string }[] }).__E2E_CALLS__ ?? []).length,
  );
  await result.click();
  await expect(search).toHaveValue("relat");
  await expect(page.getByRole("checkbox", { name: "Responder o time sobre a estimativa da migração" })).toBeVisible();
  await expect(page.getByText("subtarefa:")).toBeVisible();
  const extraCalls = await page.evaluate(
    (start) =>
      ((window as unknown as { __E2E_CALLS__: { cmd: string }[] }).__E2E_CALLS__ ?? [])
        .slice(start)
        .map((c) => c.cmd)
        .filter((cmd) => cmd.startsWith("task_")),
    callsBefore,
  );
  expect(extraCalls).toEqual([]);
  const hint = page.getByText("subtarefa:").locator("..");
  await expect(hint).not.toHaveAttribute("role", "button");
  await expect(hint).not.toHaveAttribute("tabindex");
  await expect(hint.locator("button")).toHaveCount(0);
});
