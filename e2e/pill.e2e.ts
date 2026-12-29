import { expect, test, type Page } from "@playwright/test";
import { calls, mockTauri } from "./mock";

/** Fictitious content only (public repository). */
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
const THUMB = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==";

test.use({ viewport: { width: 420, height: 420 } });

async function open(page: Page, cfg: object = {}, snap: object = {}) {
  await mockTauri(page, { fixed: { clip_thumb: THUMB, "plugin:window|is_visible": true, strip_config_get: { ...CFG, ...cfg }, strip_snapshot: { ...SNAPSHOT, ...snap } } });
  await page.clock.setFixedTime(NOW);
  await page.goto("/?strip");
  return page.getByRole("button", { name: "Mini-dashboard do Canto" });
}
const shell = (page: Page) => page.locator("[data-pill-view]");
/** Consecutive repeats count once: the dev build mounts every effect twice. */
const sizes = async (page: Page) =>
  (await calls(page))
    .filter((c) => c.cmd === "strip_resize")
    .map((c) => c.args as { width: number; height: number })
    .filter((s, i, all) => i === 0 || s.width !== all[i - 1].width || s.height !== all[i - 1].height);

test("the pill grows past the day's size, settles on it and shrinks back, resizing the window twice each way", async ({ page }) => {
  const pill = await open(page);
  await expect(pill).toContainText("10:06");
  await expect.poll(async () => (await sizes(page)).length).toBe(1);
  await pill.click();
  await expect(page.getByText("Planejamento da sprint")).toBeVisible();
  await expect.poll(async () => (await sizes(page)).length).toBe(3);
  const [closed, room, exact] = await sizes(page);
  expect(room.height).toBeGreaterThan(exact.height);
  const box = (await shell(page).boundingBox())!;
  expect(Math.ceil(box.height) + 4).toBe(exact.height);
  await page.keyboard.press("Escape");
  await expect.poll(async () => (await sizes(page)).length).toBe(5);
  expect((await sizes(page)).at(-1)).toEqual(closed);
});

test("with reduced motion it changes at once", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  const pill = await open(page);
  await expect.poll(async () => (await sizes(page)).length).toBe(1);
  await pill.click();
  await expect.poll(async () => (await sizes(page)).length).toBe(2);
  expect(await shell(page).evaluate((el) => el.getAnimations().length)).toBe(0);
});

test("nothing in the grown pill is cut, at the bottom edge and at every zoom", async ({ page }) => {
  for (const scale of [80, 100, 140]) {
    const pill = await open(page, { edge: "bottom", align: "end", scale });
    await pill.click();
    const spill = () => shell(page).evaluate((el) => (el.getAnimations().length ? null : [el.scrollWidth - el.clientWidth, el.scrollHeight - el.clientHeight]));
    await expect(shell(page)).toHaveAttribute("data-pill-view", "day");
    await expect.poll(spill, `zoom ${scale}`).toEqual([0, 0]);
    const [box, window] = [(await shell(page).boundingBox())!, (await sizes(page)).at(-1)!];
    expect(window.width, `zoom ${scale}`).toBeGreaterThanOrEqual(Math.floor(box.width));
    expect(window.height, `zoom ${scale}`).toBeGreaterThanOrEqual(Math.floor(box.height));
  }
});

test("the arrows walk the day and the join button reaches the meeting", async ({ page }) => {
  const pill = await open(page);
  await pill.click();
  await page.keyboard.press("ArrowDown");
  await expect(page.getByRole("button", { name: /Planejamento da sprint/ })).toBeFocused();
  await page.keyboard.press("ArrowDown");
  await expect(page.getByRole("button", { name: "Entrar" })).toBeFocused();
  await page.keyboard.press("Enter");
  await expect.poll(async () => (await calls(page)).some((c) => c.cmd === "strip_join")).toBe(true);
});

test("a code from an e-mail can be copied before and after the pill grows, without clipping", async ({ page }) => {
  const pill = await open(page, {}, { code: { value: "482913", from: "Loja Aurora", at: at(10, 5) } });
  await expect(pill).toContainText("482913");
  const copy = page.getByRole("button", { name: "copiar o código de Loja Aurora" });
  await expect(copy).toBeVisible();
  await pill.click();
  await copy.click();
  expect((await calls(page)).filter((c) => c.cmd === "gmail_code_copy")).toHaveLength(1);
  await expect(page.getByText("482913")).toBeHidden();
});

test("a copied image is dragged out of the pill without moving it, and a plain click opens it", async ({ page }) => {
  const pill = await open(page, {}, { shot: { id: "ab12", width: 1600, height: 900 } });
  await expect(pill).toContainText("Imagem copiada");
  const thumb = page.getByRole("button", { name: "abrir a imagem copiada" });
  const count = async (cmd: string) => (await calls(page)).filter((c) => c.cmd === cmd).length;
  await thumb.click();
  await expect.poll(() => count("clip_fresh_open")).toBe(1);
  expect(await count("clip_drag")).toBe(0);
  const box = (await thumb.boundingBox())!;
  await page.mouse.move(box.x + 8, box.y + 8);
  await page.mouse.down();
  // One jump out of the thumbnail: a quick pull never moves inside it.
  await page.mouse.move(box.x + 90, box.y + 160);
  await expect.poll(() => count("clip_drag")).toBe(1);
  await page.mouse.up();
  expect((await calls(page)).find((c) => c.cmd === "clip_drag")!.args).toEqual({ id: "ab12" });
  expect(await count("strip_drag")).toBe(0);
  expect(await count("clip_fresh_open")).toBe(1);
  await page.mouse.move(400, 400);
  await pill.click();
  await expect(shell(page)).toHaveAttribute("data-pill-view", "day");
  await expect(thumb).toBeVisible();
  await expect(page.getByRole("button", { name: "Abrir", exact: true })).toBeVisible();
});

const BIRD = { quiet: false, broken: [{ repo: "acme/loja", job: "build", url: "https://github.com/acme/loja/runs/1", sha: "a1" }], passed: null, stalled: 0, stalled_hours: 48, down: 0 };
const pose = (page: Page) => page.locator("[data-pill-view] button .canto-canary svg").first();

test("the canary falls once, stays down and gets up when the broken job is opened", async ({ page }) => {
  const pill = await open(page, {}, { canary: BIRD });
  const bird = pill.locator(".canto-canary");
  await expect(bird).toHaveAttribute("data-mood", "faint");
  await expect(pose(page)).toHaveCSS("transform", "matrix(1, 0, 0, 1, -96, 0)");
  await pill.click();
  await page.getByRole("button", { name: "A main quebrou" }).click();
  await expect(bird).toHaveAttribute("data-mood", "idle");
  expect((await calls(page)).some((c) => c.cmd === "open_link" && (c.args as { url: string }).url === BIRD.broken[0].url)).toBe(true);
});

test("with reduced motion the canary keeps still in the pose that says what happened", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await open(page, {}, { canary: BIRD });
  await expect(pose(page)).toHaveCSS("transform", "matrix(1, 0, 0, 1, -96, 0)");
  expect(await pose(page).evaluate((el) => el.getAnimations().length)).toBe(0);
});

const HELPER = { day: "2026-10-09", next: [], free_until: null, pause_since: null, rain: null, birthdays: [], close: null };
const PICK = { id: "t1", title: "Responder sobre a estimativa", left_min: 20, estimate_min: 25, tracked_secs: 300, high: false, late: false };

test("the bird's line fits the closed pill and its card answers with the keyboard", async ({ page }) => {
  const pill = await open(page, {}, { canary: { ...BIRD, broken: [] }, helper: { ...HELPER, next: [PICK], free_until: at(10, 30) } });
  await expect(pill).toContainText("Que tal Responder sobre a estimativa?");
  const spill = () => shell(page).evaluate((el) => (el.getAnimations().length ? null : el.scrollWidth - el.clientWidth));
  await expect.poll(spill).toBe(0);
  // The text's width depends on the system's font: what counts is that the window is asked to hold all of it.
  const width = (await shell(page).boundingBox())!.width;
  await expect.poll(async () => (await sizes(page)).at(-1)!.width).toBeGreaterThanOrEqual(Math.floor(width));
  await pill.click();
  await expect(page.getByText("Tori sugere agora")).toBeVisible();
  // One row for the task, not the suggestion and the next task saying the same.
  await expect(page.getByText("Responder sobre a estimativa")).toHaveCount(1);
  const focus = page.getByRole("button", { name: "Focar agora" });
  for (let i = 0; i < 6 && !(await focus.evaluate((el) => el === document.activeElement)); i++) await page.keyboard.press("ArrowDown");
  await expect(focus).toBeFocused();
});

test("text dragged onto the pill becomes a task that can be taken back", async ({ page }) => {
  const pill = await open(page, {}, { canary: { ...BIRD, broken: [] }, helper: HELPER });
  const data = await page.evaluateHandle(() => {
    const d = new DataTransfer();
    d.setData("text/plain", "Ligar para a gráfica às 15h");
    return d;
  });
  await pill.dispatchEvent("dragover", { dataTransfer: data });
  await expect(pill.locator(".canto-canary")).toHaveAttribute("data-mood", "eat");
  await pill.dispatchEvent("drop", { dataTransfer: data });
  await expect(pill).toContainText("Virou tarefa: Ligar para a gráfica");
  const ran = async (cmd: string) => (await calls(page)).filter((c) => c.cmd === cmd).map((c) => c.args);
  expect(await ran("task_set_schedule")).toHaveLength(1);
  await page.getByRole("button", { name: "Desfazer" }).click();
  await expect.poll(async () => (await ran("item_delete")).length).toBe(1);
});
