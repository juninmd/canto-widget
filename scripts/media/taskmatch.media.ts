import { test } from "@playwright/test";
import { fullScene, TABS } from "./scene";
import { settle } from "./stage";
import { seedVault } from "./vault";
import { NOTES, TASKS } from "./data-vault";

const TASKS_MATCH = TASKS.map((task) =>
  task.id === "t2"
    ? { ...task, subtasks: [...(task.subtasks ?? []), { id: "s3", title: "Enviar relatório de custos", done: false }] }
    : task.id === "t6"
      ? { ...task, context: { kind: "app" as const, name: "Relatórios" } }
      : task,
);

/** Tasks search shows why each result matched. Fictitious fixture from data-vault.ts, clock frozen by the scene. */
test("tasks search shows why each result matched", async ({ browser }) => {
  const page = await fullScene(browser, {
    knownTabs: [...TABS, "gtasks"],
    before: (p) => seedVault(p, { tasks: TASKS_MATCH, notes: NOTES }),
  });
  await page.getByRole("button", { name: "compacto" }).click();
  const search = page.getByRole("searchbox", { name: "buscar tarefas" });
  await search.fill("relat");
  await page.mouse.move(2, 2);
  await settle(page, 900);
  const shot = process.env.CANTO_SHOT ?? "after";
  await page.screenshot({ path: `docs/evidence/task-search-match/${shot}.png`, omitBackground: true, animations: "disabled" });
  await page.close();
});
