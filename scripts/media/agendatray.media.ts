import { test } from "@playwright/test";
import { fullScene, openTab } from "./scene";
import { settle } from "./stage";

/** Fictitious tray: two unscheduled tasks and a busy morning from data-vault.ts / data-agenda.ts. */
test("agenda tray time and schedule all", async ({ browser }) => {
  const page = await fullScene(browser);
  await openTab(page, "Agenda");
  const tray = page.locator("section").filter({ hasText: "Sem horário" });
  await tray.scrollIntoViewIfNeeded();
  await settle(page, 700);
  const shot = process.env.CANTO_SHOT ?? "after";
  await page.screenshot({ path: `docs/evidence/agenda-tray/${shot}.png`, omitBackground: true });
  if (shot === "after") {
    await page.getByRole("button", { name: "agendar todas (2)" }).click();
    await settle(page, 1200);
    await page.getByText("Responder o time sobre a estimativa da migração").first().scrollIntoViewIfNeeded();
    await settle(page, 500);
    await page.screenshot({ path: "docs/evidence/agenda-tray/after-scheduled.png", omitBackground: true });
  }
  await page.close();
});
