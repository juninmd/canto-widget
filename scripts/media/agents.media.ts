import { test } from "@playwright/test";
import { agentsAt } from "../../e2e/agentsFixture";
import { fullScene, openTab, TABS } from "./scene";
import { NOW, settle } from "./stage";

const APP = "docs/prints/app";

test("contas de agentes na aba Agentes", async ({ browser }) => {
  const page = await fullScene(browser, { knownTabs: [...TABS, "agents"], fixed: { agents_list: agentsAt(NOW), harness_list: [] } });
  await openTab(page, "Agentes");
  // Real wait: the page clock is frozen, and the CSS entrance animations run on the real one.
  await page.waitForTimeout(1500);
  await settle(page, 1200);
  await page.screenshot({ path: `${APP}/190-agentes-contas.png`, omitBackground: true });
  await page.getByRole("button", { name: "Adicionar conta" }).click();
  await settle(page, 1200);
  await page.screenshot({ path: `${APP}/191-agentes-adicionar.png`, omitBackground: true });
});
