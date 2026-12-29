import { expect, test, type Browser } from "@playwright/test";
import type { AgendaItem } from "../../src/lib/api";
import { ALERTS_AT, CI_FAILED, TASK_REMINDER } from "./data-alerts";
import { eventAnswers, PLANNING, REVIEW, TOWN_HALL } from "./data-event";
import { openScene, settle, type SceneOptions } from "./stage";

type Look = { skin?: SceneOptions["skin"]; enlarge?: boolean; everyone?: boolean; width?: number };

async function shot(browser: Browser, file: string, event: AgendaItem, { skin, enlarge, everyone, width = 1240 }: Look = {}) {
  const page = await openScene(browser, {
    path: "/?alert", now: new Date(ALERTS_AT.getTime() + 15_000), width, height: 760, skin, storage: { "canto.alerts.display": JSON.stringify({ style: "line" }) },
    fixed: { alert_payload: [event, CI_FAILED, TASK_REMINDER], "plugin:window|is_visible": true, ...eventAnswers(event) },
  });
  await settle(page, 900);
  await page.locator(`[data-alert-id="alert:${event.id}"]`).hover();
  await settle(page, 600);
  if (enlarge) await page.getByRole("button", { name: "Ampliar para ler" }).click();
  if (everyone) await page.getByRole("button", { name: /mostrar mais/ }).click();
  await settle(page, 600);
  await expect(page.locator("[data-event-alert]")).toBeVisible();
  await page.waitForTimeout(700);
  await page.addStyleTag({ content: "html,body{background:transparent!important}" });
  await page.locator(width < 600 ? "[data-alert-pane]" : "[data-alerts]").screenshot({ path: `docs/prints/app/${file}.png`, omitBackground: true });
}

test("reunião: organizador no topo, pauta e convidados", ({ browser }) => shot(browser, "220-aviso-reuniao", REVIEW));
test("reunião: ampliada para ler", ({ browser }) => shot(browser, "221-aviso-reuniao-ampliado", REVIEW, { enlarge: true }));
test("reunião: tema claro", ({ browser }) => shot(browser, "222-aviso-reuniao-claro", REVIEW, { skin: "claro" }));
test("reunião: 150 convidados", ({ browser }) => shot(browser, "223-aviso-150-convidados", TOWN_HALL));
test("reunião: 150 convidados, lista aberta", ({ browser }) => shot(browser, "224-aviso-150-convidados-lista", TOWN_HALL, { everyone: true }));
test("convite: o que já está na hora", ({ browser }) => shot(browser, "225-aviso-convite", PLANNING));
test("reunião: janela estreita", ({ browser }) => shot(browser, "226-aviso-reuniao-estreito", REVIEW, { width: 400 }));
