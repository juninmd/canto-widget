import { test } from "@playwright/test";
import { mapFixed } from "./data-map";
import { shoot } from "./out";
import { fullScene, openTab, TABS } from "./scene";

/** The README grid shows every tab at the same size; these two only had prints of another one. */
test("planner: the week in the default window", async ({ browser }) => {
  const page = await fullScene(browser, { knownTabs: [...TABS, "planner"] });
  await openTab(page, "Planejador");
  await shoot(page, "planner");
});

test("map: live traffic in the default window", async ({ browser }) => {
  const page = await fullScene(browser, { fixed: await mapFixed(browser) });
  await openTab(page, "Mapa");
  // Real wait: the page clock is frozen, and the CSS entrance animations run on the real one.
  await page.waitForTimeout(1800);
  await shoot(page, "map");
});
