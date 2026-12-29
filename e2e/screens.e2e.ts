import { expect, test } from "@playwright/test";
import { goTab, mockTauri } from "./mock";
import { ALL_TAB_IDS } from "./wave1Fixtures";
import { config, mockWidgets, widget } from "./widgetsFixture";

const ITEMS = ["clock", "cpu", "memory", "gpu", "temp", "disk", "network", "battery", "tasks", "weather", "event", "reviews", "notices", "health", "market"];
const STRIP = { mode: "all", density: "comfortable", icons: true, labels: true, opacity: 100, charts: true, enabled: true, edge: "top", items: ITEMS };
const SNAPSHOT = {
  cpu: 23, memory: 61, disk: 48, network: [1_250_000, 84_000], gpu: 12, temp: 54, market: { symbol: "USDBRL=X", price: 5.12, change: 0.31, currency: "BRL" },
  health: { down: 1, total: 4 }, history: { cpu: [12, 18, 15], memory: [58, 60, 61], net_down: [200, 800, 1200] }, weather: { temp: 24.4, condition: "cloudy" },
  event: { title: "Daily do time", in_min: 14, meet: true }, reviews: 3, battery: [57, false], tasks: 5, notices: 2,
};

test.describe("on an old 800x600 monitor", () => {
  test.use({ viewport: { width: 1000, height: 1000 }, screen: { width: 800, height: 600 } });

  test("the mini-dashboard and its details fit, and what is left scrolls", async ({ page }) => {
    await mockTauri(page, { fixed: { "plugin:window|is_visible": true, strip_config_get: STRIP, strip_snapshot: SNAPSHOT } });
    await page.goto("/?strip");
    const pill = page.getByRole("button", { name: "Mini-dashboard do Canto" });
    await expect(pill).toContainText("23%");
    expect((await pill.boundingBox())!.width).toBeLessThanOrEqual(800);
    await pill.click();
    // The last button of the footer is on screen, not under its bottom edge.
    const last = page.getByRole("button").last();
    await expect(last).toBeVisible();
    const box = (await last.boundingBox())!;
    expect(box.y + box.height).toBeLessThanOrEqual(600);
    // The cards keep their height and scroll: squeezed ones lost their text and the button of the next task.
    expect(await page.locator(".grid > *").evaluateAll((cards) => cards.filter((c) => c.scrollHeight > c.clientHeight + 1).length)).toBe(0);
  });

  test("a widget with every item stays inside the screen", async ({ page }) => {
    await mockWidgets(page, config(widget({ context: "blank", items: ["cpu", "memory", "gpu", "temp", "network", "disk", "battery", "ports", "docker", "agenda", "tasks", "prs", "hours", "market"] })));
    await page.goto("/?widget=w1");
    const card = page.locator("[data-widget]");
    await expect(card).toBeVisible();
    expect((await card.boundingBox())!.height).toBeLessThanOrEqual(600);
    const list = card.locator("ul").first();
    expect(await list.evaluate((ul) => ul.scrollHeight > ul.clientHeight)).toBe(true);
  });
});

test.describe("on a wide monitor", () => {
  // The window starts small and grows to what it measures, so the row must not wrap at the width it has now.
  test.use({ viewport: { width: 300, height: 200 }, screen: { width: 3440, height: 1440 } });

  test("the mini-dashboard with every item is a single line", async ({ page }) => {
    await mockTauri(page, { fixed: { "plugin:window|is_visible": true, strip_config_get: STRIP, strip_snapshot: SNAPSHOT } });
    await page.goto("/?strip");
    const pill = page.getByRole("button", { name: "Mini-dashboard do Canto" });
    await expect(pill).toContainText("23%");
    const box = (await pill.boundingBox())!;
    expect(box.width).toBeGreaterThan(1000);
    expect(box.height).toBeLessThan(40);
  });
});

test.describe("at the smallest window", () => {
  test.use({ viewport: { width: 360, height: 440 } });

  test("focusing the last field of Steam scrolls the tab, not the title bar away", async ({ page }) => {
    await mockTauri(page, { hiddenTabs: [], knownTabs: ["steam"], steam: { configured: false } });
    await page.goto("/");
    await goTab(page, "Steam");
    const send = page.locator("main form button[type=submit]");
    await send.scrollIntoViewIfNeeded();
    await expect(send).toBeInViewport();
    expect(await page.evaluate(() => [...document.querySelectorAll("[data-window-shell]")].map((e) => e.scrollTop))).toEqual([0]);
    await expect(page.locator("header").first()).toBeInViewport();
  });

  test("with every tab on, the last one of the menu is within reach", async ({ page }) => {
    await mockTauri(page, { hiddenTabs: [], knownTabs: ALL_TAB_IDS });
    await page.goto("/");
    await page.getByRole("button", { name: "mais", exact: true }).click();
    const menu = (await page.getByRole("menu").boundingBox())!;
    expect(menu.y + menu.height).toBeLessThanOrEqual(440);
    await page.getByRole("menuitem", { name: "Ajustes" }).click();
    await expect(page.locator("main")).toHaveAttribute("id", "panel-settings");
  });

  test("no tab is taller than the window: what does not fit scrolls inside it", async ({ page }) => {
    await mockTauri(page, { hiddenTabs: [], knownTabs: ALL_TAB_IDS, steam: { configured: false } });
    await page.goto("/");
    await page.getByRole("tablist").first().waitFor();
    await page.getByRole("button", { name: "mais", exact: true }).click();
    const labels = await page.locator('[role="tab"], [role="menuitem"] > span:first-child').allInnerTexts();
    await page.keyboard.press("Escape");
    expect(labels.length).toBeGreaterThan(15);
    const spill = () => page.locator("[data-window-shell]").evaluate((el) => el.scrollHeight - el.clientHeight);
    for (const label of labels) {
      await goTab(page, label.trim());
      await expect.poll(spill, label).toBeLessThanOrEqual(0);
    }
  });
});

test.describe("maximized on an ultrawide", () => {
  test.use({ viewport: { width: 3440, height: 1440 } });

  test("a tab keeps to the middle instead of stretching each row across the desk", async ({ page }) => {
    await mockTauri(page);
    await page.goto("/");
    const main = page.locator(".canto-page");
    const inner = await main.evaluate((el) => {
      const s = getComputedStyle(el);
      return el.clientWidth - parseFloat(s.paddingLeft) - parseFloat(s.paddingRight);
    });
    expect(inner).toBeLessThanOrEqual(1720);
    expect(inner).toBeGreaterThan(1500);
  });
});
