import { expect, test, type Page } from "@playwright/test";
import { calls, mockTauri } from "./mock";

/** Fictitious content only (public repository). */
const NOW = new Date(2026, 9, 9, 10, 6);
const at = (h: number, m: number) => new Date(2026, 9, 9, h, m).getTime();
const SNAPSHOT = {
  cpu: 23, memory: 61, disk: 48, network: [1_250_000, 84_000], gpu: 12, temp: 54, market: null,
  health: { down: 0, total: 4 }, history: null, weather: { temp: 20.2, condition: "rain" }, event: null,
  agenda: [{ title: "Planejamento da sprint", start_ms: at(10, 7), place: "Sala Orion", meet: true }],
  reviews: 9, battery: [57, false], tasks: 3, next_task: { id: "t1", title: "Responder sobre a estimativa" }, notices: 0,
  code: { value: "482913", from: "Loja Aurora", at: at(10, 5) },
};
const CFG = {
  enabled: true, edge: "top", mode: "one", items: ["tasks", "weather", "cpu", "memory"], density: "comfortable", icons: true, labels: false,
  opacity: 100, charts: true, align: "center", gap: 0, scale: 100, surface: "solid", dividers: true, refresh: 2, hover: false, hide_fullscreen: true, columns: 2,
};
const FOCUS = { title: "Revisar o PR do filtro de relatórios", estimateMin: 45, savedSecs: 21 * 60, flushedAt: NOW.getTime() };

test.use({ viewport: { width: 420, height: 420 } });

const emit = (page: Page, event: string, payload: unknown) =>
  page.evaluate(([e, p]) => (window as unknown as { __E2E_EMIT__: (e: string, p: unknown) => void }).__E2E_EMIT__(e as string, p), [event, payload]);

async function open(page: Page, snap: object = SNAPSHOT, focus = true) {
  await mockTauri(page, { fixed: { "plugin:window|is_visible": true, strip_config_get: CFG, strip_snapshot: snap } });
  await page.clock.setFixedTime(NOW);
  await page.goto("/?strip");
  const pill = page.getByRole("button", { name: "Mini-dashboard do Canto" });
  await pill.waitFor();
  if (focus) await emit(page, "canto://focus-running", FOCUS);
  return pill;
}

test("the chip walks code, meeting and focus without opening the day, and the main pill still opens it", async ({ page }) => {
  const pill = await open(page);
  const chip = page.locator("[data-pill-queue]");
  await expect(chip).toContainText("1/3");
  await expect(pill).toContainText("482913");
  await expect(page.getByRole("button", { name: "Copiar" })).toBeVisible();

  await chip.click();
  await expect(chip).toContainText("2/3");
  await expect(pill).toContainText("Planejamento da sprint");
  await expect(pill).toContainText("em 1 min");
  await expect(page.getByRole("button", { name: "Entrar" })).toBeVisible();

  await chip.click();
  await expect(chip).toContainText("3/3");
  await expect(pill).toContainText("Revisar o PR do filtro");
  await expect(pill).toContainText("21:00");

  await chip.click();
  await expect(chip).toContainText("1/3");
  await expect(pill).toContainText("482913");
  await expect(page.getByRole("button", { name: "Copiar" })).toBeVisible();

  await pill.click();
  await expect(page.locator("[data-pill-view]")).toHaveAttribute("data-pill-view", "day");
  await expect(page.getByText("Planejamento da sprint")).toBeVisible();
});

test("with only one thing waiting there is no chip", async ({ page }) => {
  await open(page, { ...SNAPSHOT, agenda: [], code: undefined }, false);
  await expect(page.getByRole("button", { name: "Mini-dashboard do Canto" })).toBeVisible();
  await expect(page.locator("[data-pill-queue]")).toHaveCount(0);
});

test("privacy mode blurs the code again after cycling through the queue", async ({ page }) => {
  const pill = await open(page);
  const chip = page.locator("[data-pill-queue]");
  await chip.click();
  await chip.click();
  await chip.click();
  await expect(chip).toContainText("1/3");
  await expect(pill).toContainText("482913");
  await emit(page, "canto://privacy", true);
  await expect(page.getByText("482913")).toHaveClass(/blur-sm/);
  expect((await calls(page)).some((c) => c.cmd === "strip_resize")).toBe(true);
});
