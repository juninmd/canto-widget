import { test, type Locator } from "@playwright/test";
import { backdrop, Reel } from "./out";
import { fullScene } from "./scene";
import { play, showPointer } from "./slowmo";
import { settle } from "./stage";

/** The small movements of everyday use, in one loop: icons, tabs, rows, underline, menu, count and check. */
test("gif: micro animations", async ({ browser }) => {
  test.setTimeout(180_000);
  const page = await fullScene(browser, { height: 470 });
  // Opaque corners: with transparency every GIF frame is stored whole, ten times the size.
  await backdrop(page, "#05080f");
  await settle(page, 1500);
  await page.waitForTimeout(1500);
  // What the opening left running is not part of the loop.
  await page.evaluate(() => document.getAnimations().forEach((anim) => anim.effect?.getComputedTiming().endTime !== Infinity && anim.finish()));
  await showPointer(page);
  const reel = new Reel();
  const over = async (target: Locator, ms: number) => {
    await target.hover({ force: true });
    await play(page, reel, ms);
  };
  const press = async (target: Locator, ms: number) => {
    await over(target, 160);
    await target.dispatchEvent("click");
    await play(page, reel, ms);
  };
  await over(page.getByRole("button", { name: /avisos/ }).first(), 700);
  await over(page.getByRole("button", { name: "trancar", exact: true }), 320);
  await press(page.getByRole("button", { name: "trocar modo do canto" }), 560);
  await page.keyboard.press("Escape");
  await play(page, reel, 280);
  await press(page.getByRole("tab", { name: "Notas" }), 900);
  await press(page.getByRole("tab", { name: "Agenda" }), 800);
  const views = page.getByRole("group", { name: "visão da agenda" }).getByRole("button");
  await press(views.nth(1), 520);
  await press(views.nth(0), 520);
  await press(page.getByRole("tab", { name: "Tarefas" }), 900);
  const box = page.getByRole("tabpanel").locator(".canto-check:not(:checked)").first();
  await over(box, 360);
  await box.click({ force: true });
  await play(page, reel, 1100);
  reel.save("209-microanimacoes", { width: 380, out: process.env.CANTO_MEDIA_OUT ?? "docs/prints/app", dither: "none" });
});
