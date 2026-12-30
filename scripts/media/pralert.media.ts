import { expect, test, type Browser } from "@playwright/test";
import { ALERTS_AT, CI_FAILED, OUTAGE, TASK_REMINDER } from "./data-alerts";
import { PR_ANSWERS } from "./data-pr";
import { openScene, settle, type SceneOptions } from "./stage";

const APP = "docs/prints/app";
type Shot = { skin?: SceneOptions["skin"]; tab?: string; enlarge?: boolean; display?: { avatar?: string }; closed?: boolean };

async function line(browser: Browser, file: string, { skin, tab, enlarge = !!tab, display, closed }: Shot = {}) {
  const page = await openScene(browser, {
    path: "/?alert", now: ALERTS_AT, width: 1440, height: 900, skin, storage: { "canto.alerts.display": JSON.stringify({ style: "line", ...display }) },
    fixed: { alert_payload: [CI_FAILED, OUTAGE, TASK_REMINDER], "plugin:window|is_visible": true, ...PR_ANSWERS },
  });
  await settle(page, 900);
  if (!closed) {
    await page.locator("[data-alert-id]").first().hover();
    await settle(page, 600);
    if (enlarge) await page.getByRole("button", { name: "Ampliar para ler" }).click();
    await settle(page, 600);
    await expect(page.locator("[data-alert-pane] table").first()).toBeVisible();
    if (tab) await page.getByRole("tab", { name: tab }).click();
    if (tab === "Arquivos") await page.getByRole("button", { name: "expandir tudo" }).click();
  }
  await page.waitForTimeout(700);
  await page.addStyleTag({ content: "html,body{background:transparent!important}" });
  await page.locator("[data-alerts]").screenshot({ path: `${APP}/${file}.png`, omitBackground: true });
}

test("pull request: a descrição e os checks em chips", ({ browser }) => line(browser, "217-aviso-pr"));
test("pull request: ampliado, com tudo", ({ browser }) => line(browser, "218-aviso-pr-ampliado", { enlarge: true }));
test("pull request: tema claro", ({ browser }) => line(browser, "219-aviso-pr-claro", { skin: "claro", enlarge: true }));
test("pull request: ampliado, conversa", ({ browser }) => line(browser, "237-aviso-pr-conversa", { tab: "Conversa" }));
test("pull request: ampliado, arquivos", ({ browser }) => line(browser, "238-aviso-pr-arquivos", { tab: "Arquivos" }));
test("autor à esquerda", ({ browser }) => line(browser, "239-aviso-autor-esquerda", { closed: true }));
test("autor à direita", ({ browser }) => line(browser, "240-aviso-autor-direita", { closed: true, display: { avatar: "right" } }));
