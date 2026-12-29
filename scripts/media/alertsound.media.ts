import { test } from "@playwright/test";
import { goSettings } from "../../e2e/mock";
import { fullScene, openTab } from "./scene";
import { settle } from "./stage";

test("ajustes: som dos avisos", async ({ browser }) => {
  const page = await fullScene(browser, {
    height: 640,
    storage: { "canto.alerts.sound": JSON.stringify({ volume: 60, all: "drop", meeting: "marimba", task: "same", severe: "own:a1" }) },
    fixed: { alert_sound_list: [{ id: "a1", name: "Sino da varanda" }] },
  });
  await openTab(page, "Ajustes", 1800);
  await goSettings(page, "Avisos", "Pop-up");
  await page.locator('[data-settings-section="alertSound"]').evaluate((el) => el.scrollIntoView({ block: "start" }));
  await page.waitForTimeout(1500);
  await settle(page, 1200);
  await page.screenshot({ path: "docs/prints/app/208-ajustes-som-avisos.png", omitBackground: true });
});
