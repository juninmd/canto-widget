import { test } from "@playwright/test";
import { fullScene } from "./scene";
import { settle } from "./stage";

/** Global search carries the query into Tarefas. Fictitious fixture from data-vault.ts, clock frozen by the scene. */
test("search carry", async ({ browser }) => {
  const page = await fullScene(browser);
  await page.keyboard.press("ControlOrMeta+K");
  await settle(page, 500);
  await page.keyboard.type("relat");
  await settle(page, 700);
  await page
    .getByRole("dialog", { name: "busca global" })
    .getByRole("button", { name: "Revisar o PR do filtro de relatórios", exact: true })
    .click();
  await settle(page, 1200);
  const shot = process.env.CANTO_SHOT ?? "after";
  await page.screenshot({ path: `docs/evidence/search-carry/${shot}.png`, omitBackground: true });
  await page.close();
});
