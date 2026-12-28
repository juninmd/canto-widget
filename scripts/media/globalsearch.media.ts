import { test } from "@playwright/test";
import { fullScene } from "./scene";
import { settle } from "./stage";

/** Fictitious fixture from data-vault.ts: Ctrl+K with "relat" across tasks, notes and clipboard. */
test("global search Enter and match highlighting", async ({ browser }) => {
  const page = await fullScene(browser);
  await page.keyboard.press("ControlOrMeta+K");
  const dialog = page.getByRole("dialog", { name: "busca global" });
  await dialog.waitFor();
  await settle(page, 500);
  await page.keyboard.type("relat");
  await settle(page, 900);
  await dialog.getByRole("button", { name: "Revisar o PR do filtro de relatórios" }).waitFor();
  await settle(page, 200);
  const shot = process.env.CANTO_SHOT ?? "after";
  await page.screenshot({ path: `docs/evidence/global-search-enter/${shot}.png`, omitBackground: true, animations: "disabled" });
  await page.close();
});
