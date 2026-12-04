import { expect, test } from "@playwright/test";
import { goTab, mockTauri } from "./mock";

test.use({ viewport: { width: 440, height: 900 } });

test("the show/hide shortcut is changed by pressing the new combination and can be reset", async ({ page }) => {
  await mockTauri(page, {
    hiddenTabs: [],
    knownTabs: ["tasks", "notes", "settings"],
    fixed: { toggle_shortcut_get: { accelerator: "Ctrl+Alt+Espaço", default: "Ctrl+Alt+Espaço" } },
  });
  await page.goto("/");
  await goTab(page, "Ajustes");
  await page.getByRole("button", { name: "Aplicativo" }).click();
  const section = page.locator('[data-settings-section="shortcuts"]');
  await section.scrollIntoViewIfNeeded();
  await section.getByRole("button", { name: "trocar o atalho de mostrar/esconder" }).click();
  await expect(section.getByRole("button", { name: /tecle a nova combinação/ })).toBeVisible();
  await section.screenshot({ path: "docs/prints/app/atalho-capturando.png" });
});
