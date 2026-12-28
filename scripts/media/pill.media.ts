import { test, type Page } from "@playwright/test";
import { agentsAt, asking } from "../../e2e/agentsFixture";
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

const AGENTS = agentsAt(NOW);
const BIRD = { quiet: false, broken: [], passed: null, stalled: 0, stalled_hours: 48, down: 0 };
const BROKEN = [{ repo: "aurora/loja", job: "build", url: "", sha: "a1" }];

const SHOTS = [
  { name: "calma" },
  { name: "foco", focus: true },
  { name: "reuniao", snap: { agenda: SOON } },
  { name: "dia", focus: true, open: true },
  { name: "codigo", snap: { code: { value: "482913", from: "Loja Aurora", at: NOW.getTime() } } },
  { name: "captura", snap: { shot: { id: "ab12", width: 1600, height: 900 } } },
  { name: "musica", snap: { music: { title: "Manhã de feira", artist: "Trio Exemplo", playing: true, next: true } } },
  { name: "agentes", snap: { agents: AGENTS } },
  { name: "agente-espera", snap: { agents: asking(AGENTS) } },
  { name: "agentes-dia", snap: { agents: AGENTS, agenda: [] }, open: true },
  { name: "canario", snap: { canary: BIRD } },
  { name: "canario-main", snap: { canary: { ...BIRD, broken: BROKEN } } },
  { name: "canario-dia", snap: { canary: { ...BIRD, broken: BROKEN, stalled: 2 } }, open: true },
];

/** A made-up screenshot: a window with a chart, drawn here so no real screen is ever in the repository. */
const drawing = (page: Page) =>
  page.evaluate(() => {
    const c = Object.assign(document.createElement("canvas"), { width: 480, height: 270 });
    const g = c.getContext("2d")!;
    const box = (color: string, x: number, y: number, w: number, h: number) => ((g.fillStyle = color), g.fillRect(x, y, w, h));
    box("#f4f6fb", 0, 0, 480, 270);
    box("#2f3b57", 0, 0, 480, 40);
    box("#dfe5f2", 0, 40, 110, 230);
    [70, 120, 95, 165, 140].forEach((h, i) => box(i === 3 ? "#f08a4b" : "#5b8def", 150 + i * 60, 245 - h, 38, h));
    return c.toDataURL("image/png");
  });

for (const { name, focus, snap, open } of SHOTS) {
  test(`pill ${name}`, async ({ browser }) => {
    const page = await browser.newPage({ viewport: { width: 420, height: 520 }, deviceScaleFactor: 2 });
    const clip_thumb = await drawing(page);
    await mockTauri(page, { fixed: { clip_thumb, "plugin:window|is_visible": true, strip_config_get: CFG, strip_snapshot: { ...SNAPSHOT, ...snap } } });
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
