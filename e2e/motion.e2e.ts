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

const launch = async (page: Page) => {
  await mockTauri(page);
  await page.goto("/");
  await page.getByRole("tab", { name: "Notas" }).waitFor();
};

test("the panel comes from the side of the picked tab", async ({ page }) => {
  await launch(page);
  const startsAt = async (name: string) => {
    await page.getByRole("tab", { name }).click();
    return page.getByRole("tabpanel").evaluate((el) => {
      const anim = el.getAnimations().find((a) => (a as CSSAnimation).animationName === "canto-lado")!;
      anim.pause();
      anim.currentTime = 0;
      return new DOMMatrix(getComputedStyle(el).transform).e;
    });
  };
  expect(await startsAt("Agenda")).toBe(14);
  expect(await startsAt("Notas")).toBe(-14);
});

test("a closed menu fades as a copy nobody can reach, then leaves the page", async ({ page }) => {
  await open(page);
  await page.keyboard.press("Escape");
  await expect(page.getByRole("menu")).toHaveCount(0);
  await expect(page.locator(".canto-fantasma")).toHaveCount(0);
});

test("buttons ease their colors, not only the press", async ({ page }) => {
  await launch(page);
  const eased = await page.getByRole("tab", { name: "Notas" }).evaluate((el) => getComputedStyle(el).transitionProperty);
  expect(eased).toContain("background-color");
  expect(eased).toContain("transform");
});

test("once a tab settles nothing keeps animating", async ({ page }) => {
  await launch(page);
  for (const name of ["Notas", "Clipboard", "Tarefas"]) {
    await page.getByRole("tab", { name }).click();
    await expect.poll(() => page.evaluate(() => document.getAnimations().filter((a) => a.playState === "running").length)).toBe(0);
  }
});
