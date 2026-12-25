import { test } from "@playwright/test";
import { mockWallpaper, type WallpaperName } from "../../e2e/wallpaper";
import { shoot } from "./out";
import { fullScene, openTab } from "./scene";
import { settle } from "./stage";

/** The Glass skin over fictitious wallpapers: the color changes with them, and the light side follows the system. */
const SHOTS: { name: string; wallpaper: WallpaperName; light?: boolean; tab?: string }[] = [
  { name: "skin-glass", wallpaper: "dunes" },
  { name: "skin-glass-light", wallpaper: "sea", light: true },
  { name: "skin-glass-agenda", wallpaper: "forest", tab: "Agenda" },
];

for (const { name, wallpaper, light, tab } of SHOTS) {
  test(name, async ({ browser }) => {
    const page = await fullScene(browser, { skin: "glass", before: (p) => mockWallpaper(p, wallpaper) });
    if (light) await page.emulateMedia({ colorScheme: "light" });
    if (tab) await openTab(page, tab);
    await page.waitForFunction(() => document.documentElement.style.getPropertyValue("--canto-wall-pos") !== "");
    await settle(page, 900);
    await shoot(page, name);
    if (name === "skin-glass") await page.screenshot({ path: "docs/prints/app/79-skin-glass.png", omitBackground: true });
  });
}
