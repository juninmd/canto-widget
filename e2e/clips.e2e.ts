import { expect, test, type Page } from "@playwright/test";
import { calls, mockTauri } from "./mock";

/** Fictitious content only (public repository). */
const NOW = new Date(2026, 9, 9, 10, 6);
const clip = (id: string, preview: string, min: number, more: object = {}) => ({
  id, preview, chars: preview.length, kept: preview.length, truncated: false, copied_at: NOW.getTime() - min * 60_000, pinned: false, ...more,
});
const ITEMS = [
  clip("c1", '{"status":"ok","itens":3,"proximo":null}', 1),
  clip("c2", "https://example.com/docs/guia-de-estilo", 4, { pinned: true }),
  clip("c3", "#4ade80", 9),
  clip("c4", "SELECT id, titulo\nFROM tarefas\nWHERE feita = false\nORDER BY criada_em;", 40),
  clip("c5", "Obrigado pelo retorno! Fico com a revisão do texto até sexta e aviso por aqui quando terminar.", 62),
  ...Array.from({ length: 20 }, (_, i) => clip(`d${i}`, `Anotação de exemplo número ${i + 1}`, 90 + i)),
];

test.use({ viewport: { width: 640, height: 380 } });

const emit = (page: Page, event: string, payload: unknown) =>
  page.evaluate(([e, p]) => (window as unknown as { __E2E_EMIT__: (e: string, p: unknown) => void }).__E2E_EMIT__(e as string, p), [event, payload]);

async function open(page: Page) {
  await mockTauri(page, { fixed: { clip_list: { items: ITEMS, max_pinned: 100 } } });
  await page.clock.setFixedTime(NOW);
  await page.goto("/?clips");
  const box = page.getByRole("combobox", { name: "buscar no clipboard" });
  await expect(box).toBeFocused();
  await emit(page, "canto://privacy", false);
  await emit(page, "canto://clips", null);
  await expect(page.getByRole("option")).toHaveCount(ITEMS.length);
  return box;
}

test("arrows choose, the preview follows and Enter copies without pasting", async ({ page }) => {
  await open(page);
  const preview = page.getByRole("region", { name: "prévia do item escolhido" });
  await expect(preview).toContainText('"status": "ok"');
  if (process.env.SHOT) await page.screenshot({ path: process.env.SHOT, omitBackground: true });
  await page.keyboard.press("ArrowDown");
  await expect(preview).toContainText("guia-de-estilo");
  await page.keyboard.press("ArrowDown");
  await expect(preview).toHaveAttribute("data-clip-preview", "color");
  await page.keyboard.press("Enter");
  await expect.poll(async () => (await calls(page)).find((c) => c.cmd === "clip_copy")?.args).toEqual({ id: "c3" });
  await expect.poll(async () => (await calls(page)).some((c) => c.cmd === "capture_close")).toBe(true);
});

test("a copied image shows its thumbnail beside the list and Enter copies it", async ({ page }) => {
  const dot = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==";
  const image = clip("i1", "", 0, { image: { width: 1920, height: 1080, bytes: 296_400 } });
  await mockTauri(page, { fixed: { clip_list: { items: [image, ...ITEMS], max_pinned: 100 }, clip_thumb: dot } });
  await page.clock.setFixedTime(NOW);
  await page.goto("/?clips");
  await expect(page.getByRole("combobox")).toBeFocused();
  await emit(page, "canto://privacy", false);
  await emit(page, "canto://clips", null);
  const preview = page.getByRole("region", { name: "prévia do item escolhido" });
  await expect(preview.getByAltText("imagem 1920 × 1080")).toBeVisible();
  await expect(page.getByRole("option").first()).toContainText("imagem 1920 × 1080");
  await emit(page, "canto://privacy", true);
  await expect(preview.getByRole("img")).toHaveCSS("filter", "blur(12px)");
  await page.getByRole("combobox").press("Enter");
  await expect.poll(async () => (await calls(page)).find((c) => c.cmd === "clip_copy")?.args).toEqual({ id: "i1" });
});

test("the chosen row stays in sight while the arrows walk past the edge", async ({ page }) => {
  await open(page);
  await page.keyboard.press("ArrowUp");
  const last = page.getByRole("option").last();
  await expect(last).toHaveAttribute("aria-selected", "true");
  await expect(last).toBeInViewport({ ratio: 0.95 });
});

test("the mouse chooses without taking the arrows away, and the button copies", async ({ page }) => {
  const box = await open(page);
  await page.getByRole("option").nth(3).click();
  await expect(box).toBeFocused();
  await expect(page.getByRole("region")).toContainText("ORDER BY criada_em;");
  await page.getByRole("button", { name: "copiar" }).click();
  await expect.poll(async () => (await calls(page)).find((c) => c.cmd === "clip_copy")?.args).toEqual({ id: "c4" });
});
