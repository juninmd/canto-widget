import { test } from "@playwright/test";
import { KINDS } from "../../e2e/alertfixtures";
import { goSettings } from "../../e2e/mock";
import { ALERTS_AT } from "./data-alerts";
import { fullScene, openTab } from "./scene";
import { FULL_CARD, openScene, settle } from "./stage";

const APP = "docs/prints/app";

for (const [kind, file] of [["birthdayToday", "192-aviso-aniversario"], ["birthdayEve", "193-aviso-aniversario-vespera"]] as const) {
  test(`alert: ${kind}`, async ({ browser }) => {
    const page = await openScene(browser, { path: "/?alert", now: ALERTS_AT, width: 420, height: 640, storage: FULL_CARD, fixed: { alert_payload: [KINDS[kind]] } });
    // Real wait: the page clock is frozen, and the CSS entrance animations run on the real one.
    await page.waitForTimeout(1500);
    // The entrance scales the card, so its box on screen is smaller than its layout.
    const height = await page.getByRole("alertdialog").evaluate((el) => (el as HTMLElement).offsetHeight);
    await page.setViewportSize({ width: 420, height });
    await settle(page, 300);
    await page.screenshot({ path: `${APP}/${file}.png`, omitBackground: true, animations: "disabled" });
  });
}

test("aniversários em Ajustes", async ({ browser }) => {
  const page = await fullScene(browser, { fixed: { birthday_alerts_get: { today: true, today_hour: 9, eve: true, eve_hour: 18 } } });
  await openTab(page, "Ajustes", 1800);
  await goSettings(page, "Avisos", "Lembretes");
  await page.getByRole("heading", { name: "Aniversários" }).evaluate((el) => el.scrollIntoView({ block: "center" }));
  await page.waitForTimeout(1500);
  await settle(page, 1200);
  await page.screenshot({ path: `${APP}/194-ajustes-aniversarios.png`, omitBackground: true });
});
