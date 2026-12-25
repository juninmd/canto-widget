import { test } from "@playwright/test";
import { mockTauri } from "../../e2e/mock";
import { BASE, settle } from "./stage";

/** The pill, one thing at a time, and the day it grows into. Fictitious content only (public repository). */
const NOW = new Date(2026, 9, 9, 10, 6);
const at = (h: number, m: number) => new Date(2026, 9, 9, h, m).getTime();
const SNAPSHOT = {
  cpu: 23, memory: 61, disk: 48, network: [1_250_000, 84_000], gpu: 12, temp: 54, market: null,
  health: { down: 0, total: 4 }, history: null, weather: { temp: 20.2, condition: "rain" }, event: null,
  agenda: [
    { title: "Planejamento da sprint", start_ms: at(10, 30), place: "Sala Orion", meet: true },
    { title: "Conversa com o time de dados", start_ms: at(14, 0), place: "", meet: false },
  ],
  reviews: 9, battery: [57, false], tasks: 3, next_task: { id: "t1", title: "Responder sobre a estimativa" }, notices: 0,
};
const CFG = {
  enabled: true, edge: "top", mode: "one", items: ["tasks", "weather", "cpu", "memory"], density: "comfortable", icons: true, labels: false,
  opacity: 100, charts: true, align: "center", gap: 0, scale: 100, surface: "solid", dividers: true, refresh: 2, hover: false, hide_fullscreen: true, columns: 2,
};
const FOCUS = { title: "Revisar o PR do filtro de relatórios", estimateMin: 45, savedSecs: 21 * 60, flushedAt: NOW.getTime() };
const SOON = [{ title: "Planejamento da sprint", start_ms: at(10, 11), place: "Sala Orion", meet: true }];

const SHOTS = [
  { name: "calma" },
  { name: "foco", focus: true },
  { name: "reuniao", snap: { agenda: SOON } },
  { name: "dia", focus: true, open: true },
  { name: "codigo", snap: { code: { value: "482913", from: "Loja Aurora", at: NOW.getTime() } } },
];

for (const { name, focus, snap, open } of SHOTS) {
  test(`pill ${name}`, async ({ browser }) => {
    const page = await browser.newPage({ viewport: { width: 420, height: 420 }, deviceScaleFactor: 2 });
    await mockTauri(page, { fixed: { "plugin:window|is_visible": true, strip_config_get: CFG, strip_snapshot: { ...SNAPSHOT, ...snap } } });
    await page.clock.setFixedTime(NOW);
    await page.goto(new URL("/?strip", BASE).href);
    const pill = page.getByRole("button", { name: "Mini-dashboard do Canto" });
    await pill.waitFor();
    if (focus) await page.evaluate((f) => (window as unknown as { __E2E_EMIT__: (e: string, p: unknown) => void }).__E2E_EMIT__("canto://focus-running", f), FOCUS);
    if (open) await pill.click();
    await settle(page, 1200);
    await page.locator("[data-pill-view]").screenshot({ path: `docs/prints/app/176-pilula-${name}.png`, omitBackground: true });
  });
}
