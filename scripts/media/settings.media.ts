import { expect, test, type Page } from "@playwright/test";
import { goSettings } from "../../e2e/mock";
import { shoot } from "./out";
import { FIXED, fullScene, openTab } from "./scene";
import { openScene, settle } from "./stage";

/** Opens the tab and page of a section and brings its heading to the top. */
async function toSection(page: Page, title: RegExp, tab: string, part?: string) {
  await goSettings(page, tab, part);
  await settle(page, 1500);
  const heading = page.locator("h3, h4, legend").filter({ hasText: title }).first();
  await expect(heading).toHaveCount(1, { timeout: 20_000 });
  await heading.evaluate((el) => (el.closest("[data-settings-section], section, fieldset") ?? el).scrollIntoView({ block: "start" }));
  await settle(page, 500);
}

for (const skin of ["hueco-mundo", "dracula", "aurora", "claro", "grafite"] as const) {
  test(`skin: ${skin}`, async ({ browser }) => {
    const page = await fullScene(browser, { skin });
    await settle(page, 900);
    await shoot(page, `skin-${skin}`);
  });
}

test("settings: the top of the tab", async ({ browser }) => {
  const page = await fullScene(browser);
  await openTab(page, "Ajustes");
  await shoot(page, "settings");
});

for (const [name, legend, tab, part] of [
  ["security", /Segurança/, "Cofre", "Segurança"],
  ["sync", /Pasta sincronizada/, "Cofre", "Backup e pasta"],
  ["dnd", /Não perturbe/, "Avisos", "Foco"],
  ["tabs", /Abas visíveis/, "Abas", "Visíveis"],
] as const) {
  test(`settings: ${name}`, async ({ browser }) => {
    const page = await fullScene(browser);
    await openTab(page, "Ajustes");
    await toSection(page, legend, tab, part);
    await shoot(page, `settings-${name}`);
  });
}

test("a locked vault", async ({ browser }) => {
  const page = await openScene(browser, { unlocked: false, fixed: { biometric_status: FIXED.biometric_status } });
  await settle(page, 800);
  await shoot(page, "lock");
});

/** A vault that does not exist yet becomes unlocked once `vault_create` is called, as in a first run. */
async function firstRun(page: Page) {
  await page.addInitScript(() => {
    localStorage.removeItem("canto.onboarding.visto");
    const w = window as unknown as { __TAURI_INTERNALS__: { invoke: (cmd: string, args?: unknown) => Promise<unknown> } };
    const base = w.__TAURI_INTERNALS__.invoke;
    let created = false;
    w.__TAURI_INTERNALS__.invoke = async (cmd, args) => {
      if (cmd === "vault_create") return void (created = true);
      if (cmd === "vault_status") return { exists: created, unlocked: created };
      return base(cmd, args);
    };
  });
}

test("first run: create the vault, then the welcome", async ({ browser }) => {
  const page = await fullScene(browser, { before: firstRun });
  await settle(page, 800);
  await page.getByPlaceholder("senha mestra", { exact: true }).fill("demo-demo-demo");
  await page.getByPlaceholder("repita a senha").fill("demo-demo-demo");
  await settle(page, 400);
  await shoot(page, "create-vault");
  await page.getByRole("button", { name: /criar/i }).click();
  await settle(page, 1200);
  await shoot(page, "onboarding");
});

test("settings: tab order, with Agenda moved to the front of the bar", async ({ browser }) => {
  const page = await fullScene(browser);
  await openTab(page, "Ajustes");
  await toSection(page, /Ordem das abas/, "Abas", "Ordem");
  for (let i = 0; i < 3; i++) await page.getByRole("button", { name: "mover Agenda para cima" }).click();
  await settle(page, 600);
  await shoot(page, "settings-tab-order");
  await openTab(page, "Agenda");
  await shoot(page, "tabs-reordered");
});

test("settings in tabs: a short one, a long one with its pages, and the search across them", async ({ browser }) => {
  const page = await fullScene(browser);
  const save = (name: string) => page.screenshot({ path: `docs/prints/app/${name}.png`, omitBackground: true });
  await openTab(page, "Ajustes");
  // Real wait: the page clock is frozen, and the CSS entrance animations run on the real one.
  await page.waitForTimeout(1500);
  await save("195-ajustes-abas");
  await goSettings(page, "Avisos", "Foco");
  await settle(page, 900);
  await page.waitForTimeout(800);
  await save("196-ajustes-avisos-foco");
  await page.getByRole("searchbox", { name: "buscar ajuste" }).fill("senha");
  await settle(page, 900);
  await page.waitForTimeout(800);
  await save("197-ajustes-busca");
});
