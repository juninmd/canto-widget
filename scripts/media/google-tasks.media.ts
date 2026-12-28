import { test } from "@playwright/test";
import { goSettings } from "../../e2e/mock";
import { fullScene, openTab, TABS } from "./scene";
import { settle } from "./stage";

const APP = "docs/prints/app";

test("google tarefas em aba própria e a opção em Ajustes", async ({ browser }) => {
  const page = await fullScene(browser, { knownTabs: [...TABS, "gtasks"] });
  await openTab(page, "Google Tarefas");
  // Real wait: the page clock is frozen, and the CSS entrance animations run on the real one.
  await page.waitForTimeout(1800);
  await page.screenshot({ path: `${APP}/186-aba-google-tarefas.png`, omitBackground: true });

  await openTab(page, "Ajustes");
  await goSettings(page, "Abas", "Visíveis");
  const option = page.getByRole("checkbox", { name: "Google Tarefas" });
  await option.evaluate((el) => el.scrollIntoView({ block: "center" }));
  await settle(page, 1800);
  await page.screenshot({ path: `${APP}/187-ajustes-aba-google-tarefas.png`, omitBackground: true });
});
