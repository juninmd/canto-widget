import { expect, test, type Page } from "@playwright/test";
import { calls, mockTauri } from "./mock";
import { KINDS, pr, watchErrors } from "./alertfixtures";

/** A laptop screen: the pane has room beside the rows. */
test.use({ viewport: { width: 1100, height: 720 } });

const SNAPSHOT = {
  cpu: 23, memory: 61, disk: 48, network: [1_250_000, 84_000], gpu: 12, temp: 54, market: null, health: { down: 0, total: 4 },
  history: null, weather: { temp: 20.2, condition: "rain" }, event: null, agenda: [], reviews: 9, battery: null, tasks: 3, next_task: null, notices: 0,
};
const PILL = {
  enabled: true, alerts: true, edge: "top", mode: "one", items: ["clock", "cpu"], density: "comfortable", icons: true, labels: false, opacity: 100,
  charts: true, align: "center", gap: 0, scale: 100, surface: "solid", dividers: true, refresh: 2, hover: true, hide_fullscreen: true, columns: 2,
};
const FAILED = [pr("ci", 171), pr("ci", 172)];

async function ring(page: Page, alerts: unknown[], display: object = {}, fixed: object = {}, path = "/?alert") {
  await page.addInitScript((v) => localStorage.setItem("canto.alerts.display", JSON.stringify(v)), display);
  await mockTauri(page, { fixed: { alert_payload: alerts, "plugin:window|is_visible": true, strip_snapshot: SNAPSHOT, ...fixed } });
  await page.goto(path);
}
const pane = (page: Page) => page.locator("[data-alert-pane]");
const row = (page: Page, title: string) => page.locator("[data-alert-id]", { hasText: title });
const resized = async (page: Page) => (await calls(page)).filter((c) => c.cmd === "alert_resize").at(-1)?.args as { height: number; width: number; flush: boolean };

test("by default an alert is one small line, and hovering opens the details without moving it", async ({ page }) => {
  const errors = watchErrors(page);
  await ring(page, [KINDS.task, ...FAILED]);
  const line = row(page, "Enviar relatório semanal");
  await expect(line).toBeVisible();
  await expect(pane(page)).toHaveCount(0);
  await expect.poll(async () => (await resized(page))?.width).toBe(420);
  const before = (await line.boundingBox())!;
  expect(before.height).toBeLessThanOrEqual(48);

  await line.hover();
  await expect(pane(page)).toBeVisible();
  expect(await line.boundingBox()).toEqual(before);
  await expect.poll(async () => (await resized(page)).width).toBe(888);
  // The cursor crosses into the pane and the pane stays; leaving both folds it.
  await pane(page).getByRole("button", { name: "concluir tarefa" }).hover();
  await page.waitForTimeout(400);
  await expect(pane(page)).toBeVisible();
  await page.mouse.move(5, 5);
  await expect(pane(page)).toHaveCount(0);
  expect((await calls(page)).filter((c) => c.cmd === "strip_focus")).toHaveLength(0);
  expect(errors).toEqual([]);
});

test("a meeting arrives open with its guests and the window hugs rows and details", async ({ page }) => {
  await ring(page, [KINDS.meeting, KINDS.task]);
  await expect(pane(page)).toContainText("Daily do time");
  const list = (await page.locator("[data-alerts]").boundingBox())!;
  await expect.poll(async () => { const r = await resized(page); return [r.width, r.height, r.flush]; }).toEqual([Math.ceil(list.width), Math.ceil(list.height), false]);
});

test("the keyboard opens, enters and folds the details", async ({ page }) => {
  await ring(page, [KINDS.task]);
  await expect(row(page, "Enviar relatório semanal")).toBeVisible();
  await page.keyboard.press("Tab");
  await expect(pane(page)).toBeVisible();
  await page.keyboard.press("Enter");
  await expect(pane(page).locator("[data-actions] button").first()).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(pane(page)).toHaveCount(0);
});

/** They open under the cursor and need room: if the button moved away the menu would close and open again forever. */
async function steadyActions(page: Page) {
  const button = pane(page).getByRole("button", { name: "ações rápidas" });
  const before = (await button.boundingBox())!;
  await button.hover();
  await expect(pane(page).locator("[data-quick-actions]")).toBeVisible();
  const after = (await button.boundingBox())!;
  expect(Math.abs(after.y - before.y)).toBeLessThan(2);
  const menu = (await pane(page).locator("[data-quick-actions]").boundingBox())!;
  const box = (await pane(page).boundingBox())!;
  expect(menu.y).toBeGreaterThanOrEqual(box.y);
  expect(menu.y + menu.height).toBeLessThanOrEqual(box.y + box.height);
  expect(menu.x + menu.width).toBeLessThanOrEqual(box.x + box.width);
}

test("quick actions fit inside the pane and the button stays under the cursor", async ({ page }) => {
  await ring(page, [pr("ready", 171)]);
  await page.locator("[data-alert-id]").hover();
  await expect(pane(page)).toBeVisible();
  await page.waitForTimeout(300);
  await steadyActions(page);
});

for (const edge of ["top", "bottom"]) {
  test(`quick actions stay put on a pill at the ${edge}`, async ({ page }) => {
    await ring(page, [pr("ready", 171), KINDS.task], { style: "pill" }, { strip_config_get: { ...PILL, edge } }, "/?strip");
    await page.getByRole("button", { name: "Mini-dashboard do Canto" }).click();
    await page.waitForTimeout(900);
    await page.locator("[data-alert-id]", { hasText: "atlas" }).hover();
    await expect(pane(page)).toContainText("Exemplo de PR 171");
    await page.waitForTimeout(900);
    await steadyActions(page);
  });
}

test("on the edge the lines shrink to icons glued to the side, and an icon still opens the details", async ({ page }) => {
  await ring(page, [KINDS.task, ...FAILED], { style: "edge" });
  await expect(page.locator("[data-alert-id]").first()).toBeVisible();
  await expect.poll(async () => (await resized(page))?.width, { timeout: 8000 }).toBe(44);
  expect((await resized(page)).flush).toBe(true);
  await page.locator("[data-alert-id]").last().hover();
  await expect(pane(page)).toBeVisible();
  await page.getByRole("button", { name: "fechar todos" }).click();
  await expect(page.locator("[data-alert-id]")).toHaveCount(0);
});

test("a narrow screen stacks the details over the rows, all inside it", async ({ page }) => {
  await page.setViewportSize({ width: 700, height: 600 });
  await ring(page, [KINDS.meeting, ...FAILED]);
  await expect(pane(page)).toBeVisible();
  const [box, list] = [(await pane(page).boundingBox())!, (await page.locator("[data-alert-id]").first().boundingBox())!];
  expect(box.y).toBeGreaterThanOrEqual(0);
  expect(box.y + box.height).toBeLessThanOrEqual(list.y);
});

test("the pill lists the alerts with the details beside them, and the corner stays empty", async ({ page }) => {
  const errors = watchErrors(page);
  await ring(page, [KINDS.task, ...FAILED], { style: "pill" }, { strip_config_get: PILL }, "/?strip");
  await expect(page.locator('[data-pill-view="alert"]')).toBeVisible();
  await expect(page.getByRole("button", { name: "avisos pendentes: 3" })).toBeVisible();
  await page.getByRole("button", { name: "Mini-dashboard do Canto" }).hover();
  await expect(page.locator('[data-pill-view="alerts"]')).toBeVisible();
  // The spring moves the rows under a cursor that arrives too soon.
  await page.waitForTimeout(900);
  await row(page, "Enviar relatório semanal").hover();
  await expect(pane(page)).toContainText("Enviar relatório semanal");
  await page.getByRole("button", { name: "fechar todos" }).click();
  await expect(page.locator("[data-alert-chip]")).toHaveCount(0);
  expect(errors).toEqual([]);

  await page.goto("/?alert");
  await page.waitForTimeout(400);
  expect((await calls(page)).filter((c) => c.cmd === "alert_payload")).toHaveLength(0);
});
