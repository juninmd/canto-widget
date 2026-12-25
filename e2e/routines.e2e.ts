import { expect, test } from "@playwright/test";
import { ROUTINES } from "../scripts/media/data-routines";
import { goTab, mockTauri } from "./mock";
import { mockRoutines } from "./routinesFixture";

test("the button runs what is left, the failed step can be tried alone and a step by hand waits for the person", async ({ page }) => {
  // The day the seed's last run happened: yesterday's answers are not shown.
  await page.clock.setFixedTime(new Date("2026-10-09T09:00:00-03:00"));
  await mockTauri(page);
  await mockRoutines(page, ROUTINES.slice(0, 1), ["c"]);
  await page.goto("/");
  await goTab(page, "Rotinas");
  const card = page.locator('[data-routine="Começar o dia"]');
  await expect(card.locator("[data-failed]")).toContainText("HTTP 503");
  await card.getByRole("button", { name: "Rodar o que falta" }).click();
  await expect(card.locator("[data-failed]")).toContainText("HTTP 500");
  await expect(card.locator('[data-step="manual"]')).not.toHaveAttribute("data-done", "true");
  await card.getByRole("button", { name: "marcar Escolher as 3 prioridades como feito" }).click();
  await expect(card.locator('[data-step="manual"]')).toHaveAttribute("data-done", "true");
});

test("a routine made from an example is saved with its page, program and webhook, and runs", async ({ page }) => {
  await mockTauri(page);
  await mockRoutines(page, []);
  await page.goto("/");
  await goTab(page, "Rotinas");
  await page.getByRole("button", { name: /Começar o dia/ }).click();
  await page.getByLabel("endereço do passo 1").fill("github.com/pulls");
  await page.getByRole("button", { name: "escolher programa" }).click();
  await page.getByRole("button", { name: "Chamar webhook" }).click();
  await page.getByLabel("endereço do passo 4").fill("https://hooks.example.com/T00/abc");
  await page.getByText("corpo e segredo").click();
  await page.getByLabel("cabeçalho do passo 4").fill("Authorization");
  await page.getByLabel("valor secreto do passo 4", { exact: true }).fill("Bearer 123");
  await page.getByRole("button", { name: "Salvar" }).click();
  const card = page.locator('[data-routine="Começar o dia"]');
  await expect(card).toContainText("POST hooks.example.com");
  await expect(card).not.toContainText("T00");
  await card.getByRole("button", { name: "Rodar", exact: true }).click();
  await expect(card.locator("[data-done]")).toHaveCount(3);
  await card.getByRole("button", { name: "editar" }).click();
  await expect(page.getByLabel("endereço do passo 4")).toHaveAttribute("placeholder", "hooks.example.com (endereço salvo)");
  await expect(page.getByLabel("endereço do passo 4")).toHaveValue("");
});

for (const width of [360, 420]) {
  test(`nothing in the tab or the form is wider than a ${width} px window`, async ({ page }) => {
    await page.setViewportSize({ width, height: 580 });
    await mockTauri(page);
    await mockRoutines(page, ROUTINES);
    await page.goto("/");
    await goTab(page, "Rotinas");
    const wide = () => page.evaluate(() => [...document.querySelectorAll<HTMLElement>('[role="tabpanel"], [role="tabpanel"] *')].filter((el) => el.scrollWidth > el.clientWidth + 1 && getComputedStyle(el).overflowX === "auto").length);
    expect(await wide()).toBe(0);
    await page.getByRole("button", { name: "editar" }).click();
    expect(await wide()).toBe(0);
  });
}
