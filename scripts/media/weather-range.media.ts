import { expect, test } from "@playwright/test";
import { fullScene, openTab } from "./scene";

/** Fictitious forecast from data-ops.ts: the days' min..max range bars on one shared weekly scale. */
test("weather day range bars", async ({ browser }) => {
  const page = await fullScene(browser);
  await openTab(page, "Clima");
  const section = page.locator("section").filter({ has: page.locator("[data-weather-day]") }).first();
  await section.evaluate((el) => el.scrollIntoView({ block: "center" }));
  // Real wait: the page clock is frozen, and the CSS entrance animations run on the real one.
  await page.waitForTimeout(1800);
  const shot = process.env.CANTO_SHOT ?? "after";
  if (shot === "after") {
    const days = await page.locator("[data-weather-day]").count();
    await expect(page.locator("[data-weather-days]")).toHaveCount(1);
    await expect(page.locator("[data-weather-range]")).toHaveCount(days);
    await expect(page.locator("[data-weather-range]").first()).toBeVisible();
  }
  await page.screenshot({ path: `docs/evidence/weather-range-bars/${shot}.png`, omitBackground: true });
  await page.close();
});
