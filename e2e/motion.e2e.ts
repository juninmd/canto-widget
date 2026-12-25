import { expect, test, type Page } from "@playwright/test";
import { mockTauri } from "./mock";

const open = async (page: Page) => {
  await mockTauri(page);
  await page.goto("/");
  await page.getByRole("button", { name: "ações da lista" }).click();
  return page.getByRole("menu");
};
/** Size of the menu, as a share of its rest size, at each point of its entrance. */
const scales = (page: Page) =>
  page.getByRole("menu").evaluate((el) => {
    const anim = el.getAnimations()[0];
    if (!anim) return [];
    anim.pause();
    return Array.from({ length: 39 }, (_, i) => {
      anim.currentTime = i * 10;
      return el.getBoundingClientRect().width / (el as HTMLElement).offsetWidth;
    });
  });

test("a menu goes a little past its size and settles", async ({ page }) => {
  await open(page);
  const seen = await scales(page);
  expect(seen[0]).toBeCloseTo(0.9, 2);
  expect(Math.max(...seen)).toBeGreaterThan(1.004);
  expect(Math.max(...seen)).toBeLessThan(1.01);
  expect(seen.at(-1)).toBeCloseTo(1, 2);
});

test("with less motion asked, a menu never changes size", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await open(page);
  expect((await scales(page)).every((s) => s === 1)).toBe(true);
});
