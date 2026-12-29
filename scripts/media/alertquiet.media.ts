import { expect, test, type Browser } from "@playwright/test";
import { goSettings } from "../../e2e/mock";
import { ALERTS_AT, CI_FAILED, MEETING, OUTAGE, TASK_REMINDER } from "./data-alerts";
import { PR_ANSWERS } from "./data-pr";
import { fullScene, openTab } from "./scene";
import { openScene, settle } from "./stage";

const APP = "docs/prints/app";
const PILES = [CI_FAILED, OUTAGE, TASK_REMINDER];
const PILL = {
  enabled: true, alerts: true, edge: "top", mode: "one", items: ["clock", "weather", "cpu"], density: "comfortable", icons: true, labels: false, opacity: 100,
  charts: true, align: "center", gap: 0, scale: 100, surface: "solid", dividers: true, refresh: 2, hover: true, hide_fullscreen: true, columns: 2,
};
const SNAPSHOT = {
  cpu: 23, memory: 61, disk: 48, network: [0, 0], gpu: 12, temp: 54, market: null, health: { down: 0, total: 4 }, history: null,
  weather: { temp: 20.2, condition: "rain" }, event: null, agenda: [], reviews: 2, battery: null, tasks: 3, next_task: null, notices: 0,
};

const open = (browser: Browser, alerts: unknown[], display: object, path = "/?alert", fixed: object = {}) =>
  openScene(browser, {
    path, now: ALERTS_AT, width: 1000, height: 700,
    storage: { "canto.alerts.display": JSON.stringify(display) },
    fixed: { alert_payload: alerts, "plugin:window|is_visible": true, strip_snapshot: SNAPSHOT, ...PR_ANSWERS, ...fixed },
  });

/** Only what the window would take, as Rust sizes it to the content. */
async function crop(page: Awaited<ReturnType<typeof open>>, selector: string, file: string) {
  await page.waitForTimeout(900);
  await page.addStyleTag({ content: "html,body{background:transparent!important}" });
  await page.locator(selector).screenshot({ path: `${APP}/${file}.png`, omitBackground: true });
}

test("linha: em repouso e com os detalhes", async ({ browser }) => {
  const page = await open(browser, PILES, { style: "line" });
  await settle(page, 900);
  await crop(page, "[data-alerts]", "202-avisos-linha");
  await page.locator("[data-alert-id]", { hasText: "Aurora Cloud" }).hover();
  await settle(page, 400);
  await expect(page.locator("[data-alert-pane]")).toBeVisible();
  await crop(page, "[data-alerts]", "203-avisos-linha-detalhes");
});

test("linha: a reunião chega aberta", async ({ browser }) => {
  const page = await open(browser, [CI_FAILED, MEETING], { style: "line" });
  await settle(page, 900);
  await crop(page, "[data-alerts]", "204-avisos-reuniao-aberta");
});

test("ícone na borda", async ({ browser }) => {
  const page = await open(browser, PILES, { style: "edge" });
  await settle(page, 5000);
  await page.locator("[data-alert-id]").first().hover();
  await settle(page, 400);
  await crop(page, "[data-alerts]", "205-avisos-borda");
});

test("no mini-dashboard", async ({ browser }) => {
  const page = await open(browser, PILES, { style: "pill" }, "/?strip", { strip_config_get: PILL });
  await settle(page, 900);
  await page.getByRole("button", { name: "Mini-dashboard do Canto" }).hover();
  await settle(page, 1500);
  await crop(page, "[data-pill-view]", "206-avisos-pilula");
});

test("ajustes", async ({ browser }) => {
  const page = await fullScene(browser, { height: 720, fixed: { strip_config_get: PILL } });
  await openTab(page, "Ajustes", 1800);
  await goSettings(page, "Avisos", "Pop-up");
  await page.locator('[data-settings-section="alertDisplay"]').evaluate((el) => el.scrollIntoView({ block: "start" }));
  await page.waitForTimeout(1500);
  await settle(page, 1200);
  await page.screenshot({ path: `${APP}/207-ajustes-avisos-discretos.png`, omitBackground: true });
});
