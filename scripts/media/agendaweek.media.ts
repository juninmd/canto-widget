import { expect, test } from "@playwright/test";
import { fullScene, openTab } from "./scene";
import { settle } from "./stage";

const SHOT = process.env.CANTO_SHOT ?? "after";
const DIR = "docs/evidence/agenda-week-view";

/** Fictitious week of 5–11 Oct 2026, wide enough (720×580) for the seven columns; on main there is no Semana switch or grid yet. */
test("agenda semana", async ({ browser }) => {
  const page = await fullScene(browser, { width: 720, height: 580 });
  await openTab(page, "Agenda");
  if (SHOT === "after") {
    await page.getByRole("button", { name: "Semana" }).click();
    await expect(page.locator("[data-week-day]")).toHaveCount(7);
    await settle(page, 700);
  }
  await page.waitForTimeout(300);
  await page.screenshot({ path: `${DIR}/${SHOT}.png`, omitBackground: true, animations: "disabled" });
  if (SHOT === "after") {
    await page.getByRole("button", { name: "ativar modo privacidade" }).click();
    await settle(page, 700);
    await page.waitForTimeout(300);
    await page.screenshot({ path: `${DIR}/after-privacidade.png`, omitBackground: true, animations: "disabled" });
  }
  await page.context().close();
});
