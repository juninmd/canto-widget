import { test, type Browser, type Page } from "@playwright/test";
import { mockTauri } from "../../e2e/mock";
import { BASE, settle } from "./stage";

/** The pill queue: a code, a meeting in one minute and a focus session, all fighting for the same pill. Fictitious only. */
const NOW = new Date(2026, 9, 9, 10, 6);
const at = (h: number, m: number) => new Date(2026, 9, 9, h, m).getTime();
const SNAP = {
  cpu: 23, memory: 61, disk: 48, network: [1_250_000, 84_000], gpu: 12, temp: 54, market: null,
  health: { down: 0, total: 4 }, history: null, weather: { temp: 20.2, condition: "rain" }, event: null,
  agenda: [{ title: "Planejamento da sprint", start_ms: at(10, 7), place: "Sala Orion", meet: true }],
  reviews: 9, battery: [57, false], tasks: 3, next_task: { id: "t1", title: "Responder sobre a estimativa" }, notices: 0,
  code: { value: "482913", from: "Loja Aurora", at: NOW.getTime() },
};
const CFG = {
  enabled: true, edge: "top", mode: "one", items: ["tasks", "weather", "cpu", "memory"], density: "comfortable", icons: true, labels: false,
  opacity: 100, charts: true, align: "center", gap: 0, scale: 100, surface: "solid", dividers: true, refresh: 2, hover: false, hide_fullscreen: true, columns: 2,
};
const FOCUS = { title: "Revisar o PR do filtro de relatórios", estimateMin: 45, savedSecs: 21 * 60, flushedAt: NOW.getTime() };

async function open(browser: Browser) {
  const page = await browser.newPage({ viewport: { width: 420, height: 520 }, deviceScaleFactor: 2 });
  await mockTauri(page, { fixed: { "plugin:window|is_visible": true, strip_config_get: CFG, strip_snapshot: SNAP } });
  await page.clock.setFixedTime(NOW);
  await page.goto(new URL("/?strip", BASE).href);
  await page.getByRole("button", { name: "Mini-dashboard do Canto" }).waitFor();
  await page.evaluate((f) => (window as unknown as { __E2E_EMIT__: (e: string, p: unknown) => void }).__E2E_EMIT__("canto://focus-running", f), FOCUS);
  await settle(page, 1200);
  return page;
}

const shot = (page: Page, name: string) =>
  page.locator("[data-pill-view]").screenshot({ path: `docs/evidence/pill-queue/${name}.png`, omitBackground: true });

test("pill queue 1 of 3", async ({ browser }) => {
  const page = await open(browser);
  await shot(page, "after-1-of-3");
  await page.close();
});

test("pill queue 2 of 3", async ({ browser }) => {
  const page = await open(browser);
  await page.locator("[data-pill-queue]").click();
  await settle(page, 400);
  await shot(page, "after-2-of-3");
  await page.close();
});

test("pill queue 3 of 3", async ({ browser }) => {
  const page = await open(browser);
  await page.locator("[data-pill-queue]").click();
  await settle(page, 400);
  await page.locator("[data-pill-queue]").click();
  await settle(page, 400);
  await shot(page, "after-3-of-3");
  await page.close();
});
