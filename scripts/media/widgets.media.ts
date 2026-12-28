import { test } from "@playwright/test";
import { config, FEED, mockWidgets, widget } from "../../e2e/widgetsFixture";
import { goSettings, goTab } from "../../e2e/mock";
import { TEMPLATES } from "../../src/features/settings/widgetsModel";
import { BASE, settle } from "./stage";

/** The loose widgets on a made-up desktop, and their page in Ajustes. Fictitious content only (public repository). */
const DESKTOP = { width: 1280, height: 720 };
const SET = [
  widget({ id: "w1", context: "day" }),
  widget({ id: "w2", context: "code", items: ["reviews", "prs", "main", "health"] }),
  widget({ id: "w3", context: "pc", items: ["cpu", "memory", "network", "disk"], opacity: 85, top: false }),
  widget({ id: "w4", context: "agents", items: ["sessions", "usage"] }),
  widget({ id: "w5", context: "jot", items: ["capture", "clips"] }),
  widget({ id: "w6", context: "music", format: "pill", items: ["music"] }),
  widget({ id: "w7", context: "outside", format: "pill", items: ["weather", "hours", "market"] }),
];
const PLACES: Record<string, string> = {
  w1: "left:16px;top:16px", w2: "left:16px;bottom:16px", w3: "right:16px;top:16px", w4: "right:16px;bottom:16px",
  w5: "left:50%;bottom:16px;transform:translateX(-50%)", w6: "left:510px;top:16px", w7: "left:510px;top:64px",
};

test("widgets desktop", async ({ browser }) => {
  const page = await browser.newPage({ viewport: DESKTOP, deviceScaleFactor: 2 });
  await mockWidgets(page, config(...SET));
  // Each widget in a frame of its own, as each has its own window in the app.
  await page.route("**/desktop.html", (route) =>
    route.fulfill({
      contentType: "text/html",
      body: `<body style="margin:0;height:100vh;background:linear-gradient(135deg,#16324f,#3b2f63 55%,#7a4a5e)">${SET.map((w) => `<iframe id="${w.id}" src="/?widget=${w.id}" style="position:absolute;border:0;color-scheme:dark;${PLACES[w.id]}"></iframe>`).join("")}</body>`,
    }),
  );
  await page.goto(new URL("/desktop.html", BASE).href);
  for (const { id } of SET) {
    const card = page.frameLocator(`#${id}`).locator("[data-widget]");
    await card.waitFor();
    const size = await card.evaluate((el) => [el.scrollWidth + 2, el.scrollHeight + 2]);
    await page.locator(`#${id}`).evaluate((el, [w, h]) => Object.assign(el.style, { width: `${w}px`, height: `${h}px` }), size);
  }
  await settle(page, 1200);
  await page.screenshot({ path: "docs/prints/app/202-widgets-area-de-trabalho.png" });
});

for (const [name, w] of [["computador", SET[2]], ["codigo", SET[1]], ["trancado", widget({ items: ["event", "tasks", "cpu"] })]] as const) {
  test(`widget ${name}`, async ({ browser }) => {
    const page = await browser.newPage({ viewport: { width: 320, height: 420 }, deviceScaleFactor: 2 });
    await mockWidgets(page, config({ ...w, opacity: 100 }), { feed: { ...FEED, locked: name === "trancado" } });
    await page.goto(new URL(`/?widget=${w.id}`, BASE).href);
    await page.locator("[data-widget]").waitFor();
    await settle(page, 800);
    await page.locator("[data-widget]").screenshot({ path: `docs/prints/app/202-widget-${name}.png`, omitBackground: true });
  });
}

test("widgets settings", async ({ browser }) => {
  const page = await browser.newPage({ viewport: { width: 440, height: 1500 }, deviceScaleFactor: 2 });
  const work = TEMPLATES.work();
  await mockWidgets(page, { current: "a", arrangements: [{ id: "a", name: "Trabalho", widgets: work }, { id: "b", name: "Reunião", widgets: [] }] }, { monitors: ["Monitor 1", "Monitor 2"] });
  await page.goto(BASE);
  await goTab(page, "Ajustes");
  await goSettings(page, "App", "Widgets");
  const section = page.locator('[data-settings-section="widgets"]');
  // The page fades in on the real clock.
  await page.waitForTimeout(1500);
  await section.screenshot({ path: "docs/prints/app/202-widgets-ajustes.png" });
  await section.getByRole("button", { name: "Personalizar Computador" }).click();
  await section.getByRole("button", { name: "Monitor 2: em cima, à direita" }).click();
  await page.mouse.move(5, 5);
  await settle(page, 600);
  await section.screenshot({ path: "docs/prints/app/202-widgets-editar.png" });
});
