import { test, type Browser } from "@playwright/test";
import { mockTauri } from "../../e2e/mock";
import { CLIPS } from "./data-clip";
import { BASE, NOW } from "./stage";

/** Copied images in the tab and in the quick window. The "screenshot" is an invented sales panel. */
const PANEL = `<body style="margin:0;height:270px;display:grid;grid-template-columns:110px 1fr;background:#f8fafc;color:#0f172a;font:12px sans-serif">
  <aside style="background:#1e293b;color:#cbd5e1;padding:14px;line-height:2.2">Início<br><b style="color:#fff">Vendas</b><br>Estoque<br>Equipe</aside>
  <main style="padding:16px"><b style="font-size:16px">Vendas da semana</b>
    <div style="display:flex;align-items:end;gap:14px;height:150px;margin-top:18px;border-bottom:1px solid #cbd5e1">
      ${[60, 85, 52, 110, 138, 96, 72].map((h) => `<i style="flex:1;height:${h}px;background:#0d9488;border-radius:3px 3px 0 0"></i>`).join("")}
    </div><p style="display:flex;justify-content:space-between;color:#64748b">${["seg", "ter", "qua", "qui", "sex", "sáb", "dom"].map((d) => `<span>${d}</span>`).join("")}</p></main>`;

async function stage(browser: Browser, width: number, height: number) {
  const shot = await browser.newPage({ viewport: { width: 480, height: 270 } });
  await shot.setContent(PANEL);
  const thumb = `data:image/png;base64,${(await shot.screenshot()).toString("base64")}`;
  await shot.close();
  const image = { ...CLIPS[0], id: "i1", preview: "", chars: 0, kept: 0, pinned: false, copied_at: NOW.getTime() - 60_000, image: { width: 1920, height: 1080, bytes: 296_400 } };
  const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: 2 });
  await mockTauri(page, { fixed: { clip_list: { items: [image, ...CLIPS], max_pinned: 100, images: true }, clip_thumb: thumb, "plugin:window|is_visible": true } });
  await page.clock.setFixedTime(NOW);
  return page;
}

test("copied image in the tab", async ({ browser }) => {
  const page = await stage(browser, 420, 640);
  await page.goto(new URL("/", BASE).href);
  await page.getByRole("tab", { name: "Clipboard" }).click();
  await page.getByAltText("imagem 1920 × 1080").waitFor();
  await page.waitForTimeout(1500);
  await page.screenshot({ path: "docs/prints/app/179-copiados-imagem.png" });
});

test("copied image in the quick window", async ({ browser }) => {
  const page = await stage(browser, 640, 380);
  await page.goto(new URL("/?clips", BASE).href);
  const emit = (event: string, payload: unknown) =>
    page.evaluate(([e, p]) => (window as unknown as { __E2E_EMIT__: (e: string, p: unknown) => void }).__E2E_EMIT__(e as string, p), [event, payload]);
  await page.getByRole("combobox").waitFor();
  await emit("canto://privacy", false);
  await emit("canto://clips", null);
  await page.getByAltText("imagem 1920 × 1080").waitFor();
  await page.waitForTimeout(1500);
  await page.screenshot({ path: "docs/prints/app/180-copiados-imagem-janela.png" });
});
