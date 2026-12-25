import { test } from "@playwright/test";
import { mockTauri } from "../../e2e/mock";
import { BASE } from "./stage";

/** Four instants of a menu opening, side by side: the only way a still shows the spring. Fictitious content only. */
const INSTANTS_MS = [30, 70, 175, 380];

test("menu spring", async ({ browser }) => {
  const page = await browser.newPage({ viewport: { width: 420, height: 420 }, deviceScaleFactor: 2 });
  await mockTauri(page, { fixed: { "plugin:window|is_visible": true } });
  await page.goto(new URL("/", BASE).href);
  await page.getByRole("button", { name: "ações da lista" }).waitFor();
  // The page's own entrance runs on the real clock.
  await page.waitForTimeout(1500);
  await page.getByRole("button", { name: "ações da lista" }).click();
  const menu = page.getByRole("menu");
  const box = (await menu.boundingBox())!;
  const clip = { x: 420 - 250, y: Math.max(0, box.y - 60), width: 250, height: 250 };
  const frames: string[] = [];
  for (const ms of INSTANTS_MS) {
    await menu.evaluate((el, at) => {
      const [anim] = el.getAnimations();
      anim.pause();
      anim.currentTime = at;
    }, ms);
    frames.push((await page.screenshot({ clip })).toString("base64"));
  }
  const sheet = await browser.newPage({ viewport: { width: 1060, height: 300 }, deviceScaleFactor: 2 });
  await sheet.setContent(
    `<body style="margin:0;padding:14px;display:flex;gap:10px;background:#0b111d;color:#cbd5e1;font:13px sans-serif">${frames
      .map((f, i) => `<figure style="margin:0"><img width="250" src="data:image/png;base64,${f}"><figcaption>${INSTANTS_MS[i]} ms</figcaption></figure>`)
      .join("")}`,
  );
  await sheet.screenshot({ path: "docs/prints/app/178-menu-mola.png" });
});
