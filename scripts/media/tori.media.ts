import { readFileSync } from "node:fs";
import { test, type Browser, type Page } from "@playwright/test";
import { goSettings, mockTauri } from "../../e2e/mock";
import { FRAME_H, FRAME_W, FRAMES, paths, type Mood } from "../../src/features/canary/sprites";
import { backdrop, Reel } from "./out";
import { fullScene, openTab } from "./scene";
import { play } from "./slowmo";
import { BASE, settle } from "./stage";

/** Tori, the bird of the pill, at each thing it does. Fictitious content only (public repository). */
const NOW = new Date(2026, 9, 9, 14, 5);
const at = (h: number, m = 0) => new Date(2026, 9, 9, h, m).getTime();
const HELPER = { name: "Tori", voice: "line", next: true, drop: true, pause: true, rain: true, birthday: true, close: true, ci: true, day_end: 18 };
const CFG = {
  enabled: true, edge: "top", mode: "one", items: ["tasks", "weather", "cpu", "memory"], density: "comfortable", icons: true, labels: false,
  opacity: 100, charts: true, align: "center", gap: 0, scale: 100, surface: "solid", dividers: true, refresh: 2, hover: false, hide_fullscreen: true, columns: 2, canary: true, helper: HELPER,
};
const VIEW = { day: "2026-10-09", next: [] as object[], free_until: null as number | null, pause_since: null, rain: null, birthdays: [], close: null };
const pick = (id: string, title: string, high: boolean) => ({ id, title, left_min: 25, estimate_min: 30, tracked_secs: 300, high, late: false });
const NEXT = { next: [pick("t1", "Responder sobre a estimativa", true), pick("t2", "Revisar o texto do convite", false)], free_until: at(15, 30) };
const SNAPSHOT = {
  cpu: 23, memory: 61, disk: 48, network: [1_250_000, 84_000], gpu: 12, temp: 54, market: null, health: { down: 0, total: 4 }, history: null,
  weather: { temp: 20.2, condition: "rain" }, event: null, agenda: [{ title: "Conversa com o time de dados", start_ms: at(15, 30), place: "", meet: true }],
  reviews: 0, battery: [57, false], tasks: 3, next_task: { id: "t1", title: "Responder sobre a estimativa" }, notices: 0,
  canary: { quiet: false, broken: [], passed: null, stalled: 0, stalled_hours: 48, down: 0 },
};
const RAIN = { title: "Dentista", place: "Rua das Flores, 10", start_ms: at(16), from: "15:00", to: "17:00", chance: 80 };
const LEFT = [{ id: "t1", title: "Responder sobre a estimativa" }, { id: "t2", title: "Revisar o texto do convite" }];

const SHOTS: { name: string; helper: object; open?: boolean; drop?: string }[] = [
  { name: "proxima", helper: NEXT },
  { name: "proxima-cartao", helper: NEXT, open: true },
  { name: "pausa", helper: { pause_since: at(12, 30) }, open: true },
  { name: "chuva", helper: { rain: RAIN } },
  { name: "chuva-cartao", helper: { rain: RAIN }, open: true },
  { name: "aniversario", helper: { birthdays: ["Lia Exemplo"] } },
  { name: "fim-do-dia", helper: { close: { done: 6, open: LEFT } }, open: true },
  { name: "guardou", helper: {}, drop: "Ligar para a gráfica amanhã às 15h" },
];

async function pill(browser: Browser, helper: object): Promise<Page> {
  const page = await browser.newPage({ viewport: { width: 460, height: 560 }, deviceScaleFactor: 2 });
  await mockTauri(page, { fixed: { "plugin:window|is_visible": true, strip_config_get: CFG, strip_snapshot: { ...SNAPSHOT, helper: { ...VIEW, ...helper } } } });
  await page.clock.setFixedTime(NOW);
  await page.goto(new URL("/?strip", BASE).href);
  await page.getByRole("button", { name: "Mini-dashboard do Canto" }).waitFor();
  return page;
}

for (const { name, helper, open, drop } of SHOTS) {
  test(`tori ${name}`, async ({ browser }) => {
    const page = await pill(browser, helper);
    const button = page.getByRole("button", { name: "Mini-dashboard do Canto" });
    if (open) await button.click();
    if (drop) {
      const data = await page.evaluateHandle((text) => {
        const d = new DataTransfer();
        d.setData("text/plain", text);
        return d;
      }, drop);
      await button.dispatchEvent("drop", { dataTransfer: data });
      await page.getByRole("button", { name: "Desfazer" }).waitFor();
    }
    await settle(page, 1200);
    await page.waitForTimeout(600);
    await page.locator("[data-pill-view]").screenshot({ path: `docs/prints/app/214-tori-${name}.png`, omitBackground: true });
  });
}

async function save(page: Page, name: string) {
  await settle(page, 900);
  await page.screenshot({ path: `docs/prints/app/215-tori-${name}.png`, omitBackground: true, animations: "disabled" });
}

test("tori settings", async ({ browser }) => {
  const page = await fullScene(browser, { height: 900, fixed: { strip_config_get: CFG } });
  await openTab(page, "Ajustes");
  await goSettings(page, "App", "Mini-dashboard");
  await page.getByText("mostrar o canário").evaluate((el) => el.scrollIntoView({ block: "start" }));
  await save(page, "ajustes");
});

test("tori on the lock screen", async ({ browser }) => {
  const page = await fullScene(browser, {
    height: 420,
    fixed: { strip_config_get: CFG },
    before: (p) =>
      p.addInitScript(() => {
        const w = window as unknown as { __TAURI_INTERNALS__: { invoke: (cmd: string, args?: unknown) => Promise<unknown> } };
        const base = w.__TAURI_INTERNALS__.invoke;
        w.__TAURI_INTERNALS__.invoke = async (cmd, args) => (cmd === "vault_status" ? { exists: true, unlocked: false, passwordless: false } : base(cmd, args));
      }),
  });
  await save(page, "trancado");
});

test("tori with a new version", async ({ browser }) => {
  const update_check = { current: "0.25.1", latest: "0.26.0", available: true, notes: "Tori ajuda no seu dia.", date: "2026-10-09" };
  const page = await fullScene(browser, { fixed: { strip_config_get: CFG, update_check } });
  await openTab(page, "Ajustes");
  await goSettings(page, "App", "Geral");
  await page.getByText("trouxe uma versão nova").scrollIntoViewIfNeeded();
  await save(page, "versao-nova");
});

test("tori with every task done", async ({ browser }) => {
  const page = await fullScene(browser, { height: 420, fixed: { strip_config_get: CFG } });
  await openTab(page, "Tarefas");
  const open = page.getByRole("tabpanel").locator(".canto-check:not(:checked)");
  for (let left = await open.count(); left > 0; left--) {
    await open.first().click({ force: true });
    await settle(page, 900);
  }
  await page.getByText("tudo feito por hoje").scrollIntoViewIfNeeded();
  await save(page, "tudo-feito");
});

const CAPTIONS: Record<Mood, string> = {
  idle: "tudo calmo", letter: "o que fazer agora", eat: "guarda o que você soltar", pause: "hora da pausa", rain: "chuva no compromisso", party: "aniversário",
  wave: "fim do dia", sleep: "hora de foco", sing: "a CI passou", faint: "a main quebrou", helmet: "serviço fora do ar", peck: "PR sem revisão",
};

test("gif: every mood", async ({ browser }) => {
  test.setTimeout(180_000);
  const page = await browser.newPage({ viewport: { width: 480, height: 372 }, deviceScaleFactor: 2 });
  await page.clock.install({ time: NOW });
  const scale = 5;
  const bird = (mood: Mood) => {
    const width = FRAMES[mood].length * FRAME_W;
    const body = paths(FRAMES[mood]).map(({ color, d }) => `<path d="${d}" style="fill:${color}"/>`).join("");
    return `<li><span class="canto-canary" data-mood="${mood}" style="--canary-px:${scale}px"><svg viewBox="0 0 ${width} ${FRAME_H}" width="${width * scale}" height="${FRAME_H * scale}" shape-rendering="crispEdges">${body}</svg></span>${CAPTIONS[mood]}</li>`;
  };
  const css = readFileSync("src/features/canary/canary.css", "utf8");
  await page.setContent(
    `<style>:root{--color-accent:#4ade80} ${css} body{margin:0;background:#0e1420;color:#aab4c8;font:12px system-ui} ul{list-style:none;margin:0;padding:18px 10px;display:grid;grid-template-columns:repeat(4,1fr);gap:20px 6px} li{display:flex;flex-direction:column;align-items:center;gap:8px;text-align:center}</style><ul>${(Object.keys(CAPTIONS) as Mood[]).map(bird).join("")}</ul>`,
  );
  // Opaque: with transparency every GIF frame is stored whole.
  await backdrop(page, "#0e1420");
  const reel = new Reel();
  await play(page, reel, 5_000);
  reel.save("176-canario-humores", { width: 480, out: "docs/prints/app", dither: "none" });
});
