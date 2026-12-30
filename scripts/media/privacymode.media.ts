import { expect, test, type Browser, type Page } from "@playwright/test";
import { mockTauri } from "../../e2e/mock";
import { fullScene, openTab } from "./scene";
import { BASE, settle } from "./stage";

const SHOT = process.env.CANTO_SHOT ?? "after";
const DIR = "docs/evidence/privacy-full-app";

async function mainScene(browser: Browser, tab: string, collapse?: string) {
  const page = await fullScene(browser);
  await openTab(page, tab);
  if (collapse) await page.locator(`#fold-agenda-${collapse}-header`).click();
  await page.getByRole("button", { name: "ativar modo privacidade" }).click();
  await settle(page, 700);
  await page.waitForTimeout(300);
  return page;
}

async function shot(page: Page, name: string) {
  await page.screenshot({ path: `${DIR}/${name}.png`, omitBackground: true, animations: "disabled" });
}

test("privacy mode on Home", async ({ browser }) => {
  const page = await mainScene(browser, "Home");
  await shot(page, SHOT);
  await page.close();
});

test("privacy mode on Agenda", async ({ browser }) => {
  const page = await mainScene(browser, "Agenda", "ribbon");
  await shot(page, `${SHOT}-agenda`);
  await page.close();
});

test("privacy mode on Notes", async ({ browser }) => {
  const page = await mainScene(browser, "Notas");
  await shot(page, `${SHOT}-notes`);
  await page.close();
});

const AT = new Date(2026, 9, 9, 10, 6);
const at = (h: number, m: number) => new Date(2026, 9, 9, h, m).getTime();
const CFG = {
  enabled: true, edge: "top", mode: "one", items: ["tasks", "weather", "cpu", "memory"], density: "comfortable", icons: true, labels: false,
  opacity: 100, charts: true, align: "center", gap: 0, scale: 100, surface: "solid", dividers: true, refresh: 2, hover: false, hide_fullscreen: true, columns: 2,
};
const SNAP = {
  cpu: 23, memory: 61, disk: 48, network: [1_250_000, 84_000], gpu: 12, temp: 54, market: null,
  health: { down: 0, total: 4 }, history: null, weather: { temp: 20.2, condition: "rain" }, event: null,
  agenda: [{ title: "Planejamento da sprint", start_ms: at(10, 7), place: "Sala Orion", meet: true }],
  reviews: 9, battery: [57, false], tasks: 3, next_task: { id: "t1", title: "Responder sobre a estimativa" }, notices: 0,
};

test("privacy mode on the strip", async ({ browser }) => {
  const page = await browser.newPage({ viewport: { width: 420, height: 220 }, deviceScaleFactor: 2 });
  await mockTauri(page, { fixed: { "plugin:window|is_visible": true, strip_config_get: CFG, strip_snapshot: SNAP } });
  await page.clock.setFixedTime(AT);
  await page.goto(new URL("/?strip", BASE).href);
  const pill = page.getByRole("button", { name: "Mini-dashboard do Canto" });
  await expect(pill).toContainText("Planejamento da sprint");
  await page.evaluate(() => (window as unknown as { __E2E_EMIT__: (e: string, p: unknown) => void }).__E2E_EMIT__("canto://privacy", true));
  await settle(page, 700);
  await page.locator("[data-pill-view]").screenshot({ path: `${DIR}/${SHOT}-strip.png`, omitBackground: true, animations: "disabled" });
  await page.close();
});
