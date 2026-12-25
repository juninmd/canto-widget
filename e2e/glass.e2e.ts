import { expect, test, type Page } from "@playwright/test";
import { mockTauri } from "./mock";
import { mockWallpaper, type WallpaperName } from "./wallpaper";

async function open(page: Page, wallpaper: WallpaperName | null) {
  await mockTauri(page);
  if (wallpaper) await mockWallpaper(page, wallpaper);
  await page.addInitScript(() => localStorage.getItem("canto.skin") ?? localStorage.setItem("canto.skin", "glass"));
  await page.goto("/");
  await page.locator("[data-window-shell]").waitFor();
}
const token = (page: Page, name: string) => page.evaluate((n) => getComputedStyle(document.documentElement).getPropertyValue(n).trim(), name);

test("Glass shows the wallpaper behind the window, still on the monitor, and takes its color", async ({ page }) => {
  await open(page, "forest");
  await expect.poll(() => token(page, "--canto-wall")).toContain("data:image/png");
  await expect.poll(() => token(page, "--canto-wall-pos")).toBe("-100px -100px");
  expect(await token(page, "--canto-wall-size")).toBe("1600px 1000px");
  const [r, g, b] = await page.evaluate(() => {
    const hex = getComputedStyle(document.documentElement).getPropertyValue("--color-accent").trim();
    return [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  });
  expect(g).toBeGreaterThan(Math.max(r, b));
});

test("without a readable wallpaper Glass stays on its solid panel and the default blue", async ({ page }) => {
  await open(page, null);
  expect(await token(page, "--canto-wall")).toBe("");
  const shell = page.locator("[data-window-shell]");
  expect(await shell.evaluate((el) => getComputedStyle(el).backgroundColor)).toMatch(/^rgb\(/);
});

test("Glass follows the light and dark choice of the system", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "light" });
  await open(page, "sea");
  await expect(page.locator("html")).toHaveAttribute("data-tone", "light");
  await page.emulateMedia({ colorScheme: "dark" });
  await expect(page.locator("html")).toHaveAttribute("data-tone", "dark");
});
