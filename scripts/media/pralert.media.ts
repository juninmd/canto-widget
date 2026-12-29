import { expect, test, type Browser } from "@playwright/test";
import { ALERTS_AT, CI_FAILED, OUTAGE, TASK_REMINDER } from "./data-alerts";
import { PR_ANSWERS } from "./data-pr";
import { openScene, settle, type SceneOptions } from "./stage";

const APP = "docs/prints/app";

async function line(browser: Browser, file: string, { skin, enlarge }: { skin?: SceneOptions["skin"]; enlarge?: boolean } = {}) {
  const page = await openScene(browser, {
    path: "/?alert", now: ALERTS_AT, width: 1240, height: 760, skin, storage: { "canto.alerts.display": JSON.stringify({ style: "line" }) },
    fixed: { alert_payload: [CI_FAILED, OUTAGE, TASK_REMINDER], "plugin:window|is_visible": true, ...PR_ANSWERS },
  });
  await settle(page, 900);
  await page.locator("[data-alert-id]").first().hover();
  await settle(page, 600);
  if (enlarge) await page.getByRole("button", { name: "Ampliar para ler" }).click();
  await settle(page, 600);
  await expect(page.locator("[data-alert-pane] table")).toBeVisible();
  await page.waitForTimeout(700);
  await page.addStyleTag({ content: "html,body{background:transparent!important}" });
  await page.locator("[data-alerts]").screenshot({ path: `${APP}/${file}.png`, omitBackground: true });
}

test("pull request: a descrição e os checks em chips", ({ browser }) => line(browser, "217-aviso-pr"));
test("pull request: ampliado para ler", ({ browser }) => line(browser, "218-aviso-pr-ampliado", { enlarge: true }));
test("pull request: tema claro", ({ browser }) => line(browser, "219-aviso-pr-claro", { skin: "claro" }));
