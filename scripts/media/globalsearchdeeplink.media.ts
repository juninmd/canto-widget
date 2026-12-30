import { test } from "@playwright/test";
import { MEETING } from "./data-alerts";
import { fullScene, openTab } from "./scene";
import { settle } from "./stage";

const SHOT = process.env.CANTO_SHOT ?? "after";
const FIXED = { alert_payload: [MEETING], clip_list: { items: [], max_pinned: 100 } };

async function openSearch(page: Awaited<ReturnType<typeof fullScene>>, query: string) {
  await page.keyboard.press("ControlOrMeta+K");
  const dialog = page.getByRole("dialog", { name: "busca global" });
  await dialog.waitFor();
  await settle(page, 300);
  await dialog.getByRole("searchbox", { name: "busca global" }).fill(query);
  await settle(page, 900);
  return dialog;
}

test("global search deep link before/after", async ({ browser }) => {
  const page = await fullScene(browser, { fixed: FIXED });
  await openTab(page, "Tarefas", 600);
  const dialog = await openSearch(page, "onboarding");
  await dialog.getByRole("button", { name: "Ideias para o onboarding", exact: true }).waitFor();
  await settle(page, 300);
  await page.screenshot({
    path: `docs/evidence/global-search-deep-link/${SHOT}.png`,
    omitBackground: true,
    animations: "disabled",
  });
  if (SHOT === "after") {
    await dialog.getByRole("button", { name: "Ideias para o onboarding", exact: true }).click();
    await settle(page, 900);
    await page.getByPlaceholder("título").waitFor();
    await settle(page, 500);
    await page.screenshot({
      path: "docs/evidence/global-search-deep-link/after-opened.png",
      omitBackground: true,
      animations: "disabled",
    });
  }
  await page.context().close();
});

test("global search widened sources", async ({ browser }) => {
  test.skip(SHOT !== "after", "after-only evidence");
  const page = await fullScene(browser, { fixed: FIXED });
  await openTab(page, "Tarefas", 600);
  const dialog = await openSearch(page, "revis");
  await dialog.getByRole("button", { name: "Revisão da semana", exact: true }).waitFor();
  await settle(page, 300);
  await page.screenshot({
    path: "docs/evidence/global-search-deep-link/after-sources.png",
    omitBackground: true,
    animations: "disabled",
  });
  await page.context().close();
});
