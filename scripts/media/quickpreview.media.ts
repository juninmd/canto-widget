import { test } from "@playwright/test";
import { fullScene, openTab } from "./scene";
import { settle } from "./stage";

/** Fictitious quick-add line: tomorrow, 14:30, high priority; tokens already supported by parseQuickTask. */
test("quick-add preview", async ({ browser }) => {
  const page = await fullScene(browser);
  await openTab(page, "Tarefas");
  await page.getByPlaceholder(/nova tarefa/).fill("Enviar relatório amanhã às 14h30 !alta");
  await settle(page, 700);
  const shot = process.env.CANTO_SHOT ?? "after";
  await page.screenshot({ path: `docs/evidence/quick-add-preview/${shot}.png`, omitBackground: true });
  await page.close();
});
