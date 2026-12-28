import { expect, test, type Page } from "@playwright/test";
import type { Widget } from "../src/lib/api";
import { calls, goSettings, goTab } from "./mock";
import { config, FEED, mockWidgets, widget } from "./widgetsFixture";

const of = async (page: Page, cmd: string) => (await calls(page)).filter((c) => c.cmd === cmd).map((c) => c.args);
const lastSaved = async (page: Page) => (await of(page, "widget_set")).at(-1)?.widget as Widget | undefined;
const box = (page: Page) => page.locator("[data-widget]");

async function open(page: Page, w: Widget, feed = FEED) {
  await mockWidgets(page, config(w), { feed });
  await page.goto("/?widget=w1");
  await expect(box(page)).toBeVisible();
}

test("a card shows its items in the user's order and each line leads where it belongs", async ({ page }) => {
  await open(page, widget({ context: "blank", items: ["prs", "cpu", "event", "docker"] }));
  const text = await box(page).innerText();
  expect(text.indexOf("Filtro por período")).toBeLessThan(text.indexOf("CPU"));
  expect(text.indexOf("CPU")).toBeLessThan(text.indexOf("Planejamento da sprint"));
  await expect(box(page)).toContainText("CI falhou");
  await expect(box(page)).toContainText("com falha");
  await page.getByText("Fila de envio").click();
  expect(await of(page, "open_link")).toEqual([{ url: "https://github.com/aurora/api/pull/91" }]);
  await page.getByRole("button", { name: "Entrar" }).click();
  await expect.poll(() => of(page, "strip_join")).toHaveLength(1);
});

test("a pill opens on hover, closes when the mouse leaves, and a click keeps it open", async ({ page }) => {
  await open(page, widget({ context: "pc", format: "pill", items: ["cpu", "memory"] }));
  await expect(box(page)).toHaveText("23%61%");
  await page.mouse.move(400, 500);
  await box(page).hover();
  await expect(page.getByRole("heading", { name: "Computador" })).toBeVisible();
  await page.mouse.move(400, 500);
  await expect(page.getByRole("heading", { name: "Computador" })).toBeHidden();
  await box(page).hover();
  await page.getByRole("heading", { name: "Computador" }).click();
  await page.mouse.move(400, 500);
  await page.waitForTimeout(400);
  await expect(page.getByRole("heading", { name: "Computador" })).toBeVisible();
  await page.evaluate(() => window.dispatchEvent(new Event("blur")));
  await expect(page.getByRole("heading", { name: "Computador" })).toBeHidden();
});

test("with hover off only the click opens it", async ({ page }) => {
  await open(page, widget({ context: "pc", format: "pill", items: ["cpu"], hover: false }));
  await box(page).hover();
  await page.waitForTimeout(200);
  await expect(page.getByRole("heading")).toHaveCount(0);
  await page.getByRole("button", { name: "Computador" }).click();
  await expect(page.getByRole("heading", { name: "Computador" })).toBeVisible();
});

test("dragging by a line moves the widget from where it was held and does not open the line", async ({ page }) => {
  await open(page, widget({ context: "code", items: ["prs"] }));
  const line = (await page.getByText("Filtro por período").boundingBox())!;
  const x = Math.round(line.x + 10), y = Math.round(line.y + 5);
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x + 30, y + 40, { steps: 3 });
  await page.keyboard.down("Alt");
  await page.mouse.move(x + 60, y + 60);
  await page.mouse.up();
  await expect.poll(async () => (await of(page, "widget_drag")).at(-1)).toEqual({ x, y, free: true, commit: true });
  expect((await of(page, "widget_drag"))[0]).toMatchObject({ x, y, free: false, commit: false });
  expect(await of(page, "open_link")).toEqual([]);
});

test("a pill opened by hover folds back while it is dragged, held at the same share", async ({ page }) => {
  await open(page, widget({ context: "pc", format: "pill", items: ["cpu"] }));
  const small = (await box(page).boundingBox())!;
  await box(page).hover();
  await expect(page.getByRole("heading", { name: "Computador" })).toBeVisible();
  const big = (await box(page).boundingBox())!;
  await page.mouse.move(big.width / 2, big.height / 2);
  await page.mouse.down();
  await page.mouse.move(big.width / 2 + 40, big.height / 2 + 40, { steps: 3 });
  await expect(page.getByRole("heading", { name: "Computador" })).toBeHidden();
  await page.mouse.up();
  const grab = (await of(page, "widget_drag")).at(-1) as { x: number; y: number };
  expect(Math.abs(grab.x - small.width / 2)).toBeLessThanOrEqual(1);
  expect(Math.abs(grab.y - small.height / 2)).toBeLessThanOrEqual(1);
});

test("a locked one stays put, by mouse and by keyboard", async ({ page }) => {
  await open(page, widget({ locked: true }));
  await box(page).focus();
  await page.keyboard.press("ArrowRight");
  await page.mouse.move(100, 40);
  await page.mouse.down();
  await page.mouse.move(180, 140, { steps: 4 });
  await page.mouse.up();
  expect(await of(page, "widget_nudge")).toEqual([]);
  expect(await of(page, "widget_drag")).toEqual([]);
});

test("arrows move 10 px, with Shift 1 px, and Delete hides", async ({ page }) => {
  await open(page, widget());
  await box(page).focus();
  await page.keyboard.press("ArrowRight");
  await page.keyboard.press("Shift+ArrowUp");
  expect(await of(page, "widget_nudge")).toEqual([{ x: 10, y: 0 }, { x: 0, y: -1 }]);
  await page.keyboard.press("Delete");
  await expect.poll(() => lastSaved(page)).toMatchObject({ on: false });
});

test("the pin on the card chooses between above and behind the windows", async ({ page }) => {
  await open(page, widget());
  const pin = page.getByRole("button", { name: "Ficar no topo das janelas" });
  await expect(pin).toHaveAttribute("aria-pressed", "true");
  await pin.click();
  await expect(pin).toHaveAttribute("aria-pressed", "false");
  expect(await lastSaved(page)).toMatchObject({ id: "w1", top: false });
});

test("with the vault locked nothing private is on screen, and the computer still is", async ({ page }) => {
  await open(page, widget({ items: ["event", "tasks", "prs", "capture", "cpu"] }), { ...FEED, locked: true });
  await expect(box(page)).toContainText("23%");
  await expect(box(page)).toContainText("Cofre trancado");
  await expect(box(page)).not.toContainText("Planejamento");
  await expect(box(page)).not.toContainText("Responder");
  await expect(box(page)).not.toContainText("Filtro");
  await expect(page.getByRole("textbox")).toHaveCount(0);
});

test("completing a task and jotting one down go through the same commands as the Tarefas tab", async ({ page }) => {
  await open(page, widget({ items: ["tasks", "capture"] }));
  await page.getByRole("checkbox", { name: "Concluir Responder sobre a estimativa" }).click();
  await expect.poll(() => of(page, "task_complete")).toHaveLength(1);
  await page.getByRole("textbox", { name: "Nova tarefa" }).fill("Ligar para a gráfica amanhã às 9h");
  await page.keyboard.press("Enter");
  await expect(page.getByText("Tarefa salva")).toBeVisible();
  expect((await of(page, "task_add"))[0]).toMatchObject({ title: "Ligar para a gráfica" });
  expect(await of(page, "widget_nudge")).toEqual([]);
});

async function settings(page: Page, ...args: Parameters<typeof mockWidgets> extends [unknown, ...infer R] ? R : never) {
  await mockWidgets(page, ...args);
  await page.goto("/");
  await goTab(page, "Ajustes");
  await goSettings(page, "App", "Widgets");
  return page.locator('[data-settings-section="widgets"]');
}
const saved = async (page: Page) => (await of(page, "widgets_set")).at(-1)?.config as ReturnType<typeof config> | undefined;

test("Ajustes adds two of the same subject, places one on another monitor and undoes a removal", async ({ page }) => {
  const section = await settings(page, config(), { monitors: ["Monitor 1", "Monitor 2"] });
  await section.getByRole("button", { name: "Computador" }).click();
  await section.getByRole("button", { name: "Monitor 2: embaixo, à direita" }).click();
  await expect.poll(() => lastSaved(page)).toMatchObject({ context: "pc", monitor: "Monitor 2", x: 1, y: 1 });
  await section.getByLabel("Nome").fill("Servidor");
  await page.keyboard.press("Enter");
  await expect.poll(() => lastSaved(page)).toMatchObject({ name: "Servidor", monitor: "Monitor 2" });
  await section.getByRole("button", { name: "Todos os widgets" }).click();
  await section.getByRole("button", { name: /^Computador/ }).click();
  await section.getByRole("button", { name: "Remover" }).click();
  await expect(section.getByText("Computador foi removido.")).toBeVisible();
  await expect.poll(async () => (await saved(page))?.arrangements[0].widgets).toHaveLength(1);
  await section.getByRole("button", { name: "Desfazer" }).click();
  await expect(section.getByRole("switch")).toHaveCount(2);
  expect((await saved(page))?.arrangements[0].widgets.map((w) => w.name)).toEqual(["Servidor", ""]);
});

test("a ready-made set replaces the empty one, and saving under a name keeps both", async ({ page }) => {
  const section = await settings(page, config());
  await section.getByRole("button", { name: "Foco", exact: true }).click();
  await expect(section.getByRole("switch")).toHaveCount(2);
  expect((await saved(page))?.arrangements).toHaveLength(1);
  await section.getByRole("button", { name: "Salvar como…" }).click();
  await section.getByLabel("Nome do arranjo").fill("Casa");
  await section.getByRole("button", { name: "Salvar", exact: true }).click();
  await expect(section.getByRole("button", { name: "Casa", exact: true })).toHaveAttribute("aria-pressed", "true");
  expect((await saved(page))?.arrangements.map((a) => a.name)).toEqual(["Foco", "Casa"]);
});

test("on Wayland the page says why instead of offering what cannot work", async ({ page }) => {
  const section = await settings(page, config(), { supported: false });
  await expect(section).toContainText("X11");
  await expect(section.getByRole("button")).toHaveCount(0);
});
