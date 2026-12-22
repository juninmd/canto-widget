import { expect, test } from "@playwright/test";
import { calls, goTab, mockTauri } from "./mock";

const ALL_TABS = ["tasks", "notes", "clipboard", "agenda", "github", "gitlab", "status", "models"];

/** Fictitious models only (public repository). */
export const FAKE_MODELS = [
  ["aurora", "Aurora 4", "Lumen Labs", 73.2, 3.44, 142, "new"],
  ["nimbus", "Nimbus Ultra", "Stratos", 71.8, 6.25, 88, "up"],
  ["orca", "Orca Think", "Pelagic AI", 70.4, 1.1, 205, null],
  ["kestrel", "Kestrel Pro", "Altitude", 68.9, 2.75, 121, null],
  ["tide", "Tide 3 Large", "Maré Labs", 66.3, 0.62, 176, null],
  ["ember", "Ember Reason", "Forja AI", 64.0, 4.8, 64, "up"],
  ["quill", "Quill Flash", "Papiro", 60.7, 0.18, 312, null],
  ["basalt", "Basalt 2", "Rochedo", 58.1, null, 97, null],
].map(([id, name, creator, score, price, speed, badge], i) => ({ id, name, creator, score, price, speed, rank: i + 1, badge }));

export const MODELS_VIEW = {
  alerts: true,
  models: FAKE_MODELS,
  total: 187,
  fetched_at: Date.now() - 2 * 3_600_000,
  next_fetch_at: Date.now() + 3_600_000,
  throttled: false,
  error: null,
};

test("the AI models tab ranks models and sorts by the chips", async ({ page }) => {
  await mockTauri(page, { hiddenTabs: ["gitlab", "status"], knownTabs: ALL_TABS, models: MODELS_VIEW });
  await page.goto("/");
  await goTab(page, "Modelos IA");
  await expect(page.getByText("Intelligence Index · 187 modelos")).toBeVisible();
  await expect(page.locator("[data-model]").first()).toContainText("Aurora 4");
  await expect(page.getByText("$3,44 / 1M tokens")).toBeVisible();
  await page.getByRole("button", { name: "velocidade" }).click();
  await expect(page.getByRole("button", { name: "velocidade" })).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator("[data-model]").first()).toContainText("Quill Flash");
  await page.getByRole("button", { name: "parar de avisar sobre o top 10" }).click();
  expect((await calls(page)).find((c) => c.cmd === "models_alerts_set")?.args).toEqual({ enabled: false });
});

test("two marked models open side by side in Comparar", async ({ page }) => {
  await mockTauri(page, { hiddenTabs: ["gitlab", "status"], knownTabs: ALL_TABS, models: MODELS_VIEW });
  await page.goto("/");
  await goTab(page, "Modelos IA");
  await page.getByRole("button", { name: "comparar Aurora 4" }).click();
  await page.getByRole("button", { name: "comparar Quill Flash" }).click();
  await page.getByRole("button", { name: /^Comparar →/ }).click();
  await expect(page.getByText("Aurora 4 é o mais inteligente, 12,5 pontos à frente de Quill Flash.")).toBeVisible();
  await expect(page.locator("[data-radar]")).toHaveCount(2);
  await expect(page.getByText("Tabela completa")).toBeVisible();
});

test("the AI models tab is on the bar by default, even for a saved choice from before it existed", async ({ page }) => {
  // Wide enough for every tab: the narrow window sends the last ones to the "mais" menu (tabs.e2e.ts).
  await page.setViewportSize({ width: 1100, height: 700 });
  await mockTauri(page, { hiddenTabs: ["gitlab"], models: MODELS_VIEW });
  await page.goto("/");
  await expect(page.getByRole("tab", { name: "Status API" })).toBeVisible();
  await goTab(page, "Modelos IA");
  await expect(page.locator("[data-model]").first()).toContainText("Aurora 4");
  await expect(page.getByLabel(/chave/i)).toHaveCount(0);
});

test("grouping, filters and the filtered empty state work together with unifying chip styling", async ({ page }) => {
  const variants = [
    { id: "aurora-high", name: "Aurora 4 (High)", creator: "Lumen Labs", score: 73.2, price: 3.44, speed: 142, rank: 1, badge: "new", open_weights: true, reasoning: true, family_id: "aurora", family: "Aurora 4", effort: "High", released: "2026-09-30", context: 131072 },
    { id: "orca", name: "Orca Think", creator: "Pelagic AI", score: 70.4, price: 1.1, speed: 205, rank: 2, badge: null, open_weights: false, reasoning: true, family_id: "orca", family: "Orca Think", effort: null, released: "2026-08-12", context: 256000 },
    { id: "aurora-low", name: "Aurora 4 (Low)", creator: "Lumen Labs", score: 66.1, price: 3.44, speed: 188, rank: 3, badge: null, open_weights: true, reasoning: false, family_id: "aurora", family: "Aurora 4", effort: "Low", released: "2026-09-30", context: 200000 },
  ];
  await mockTauri(page, { hiddenTabs: ["gitlab", "status"], knownTabs: ALL_TABS, models: { ...MODELS_VIEW, total: 3, models: variants } });
  await page.goto("/");
  await goTab(page, "Modelos IA");
  await page.getByRole("button", { name: "agrupar níveis" }).click();
  await expect(page.getByRole("button", { name: "agrupar níveis" })).toHaveAttribute("aria-pressed", "true");
  await expect(page.getByRole("list", { name: "Aurora 4" })).toBeVisible();
  await expect(page.locator("[data-model]")).toHaveCount(3);
  await page.getByRole("button", { name: "pesos abertos" }).click();
  await expect(page.getByRole("button", { name: "pesos abertos" })).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator("[data-model]")).toHaveCount(2);
  await page.getByRole("searchbox", { name: "buscar modelos" }).fill("sem modelo");
  await expect(page.getByText("nada encontrado para “sem modelo”")).toBeVisible();
  await page.getByRole("button", { name: "limpar filtros" }).click();
  await expect(page.locator("[data-model]")).toHaveCount(3);
});

test("the compare picker works from the keyboard and closes with Escape", async ({ page }) => {
  await mockTauri(page, { hiddenTabs: ["gitlab", "status"], knownTabs: ALL_TABS, models: MODELS_VIEW });
  await page.goto("/");
  await goTab(page, "Modelos IA");
  await page.getByRole("button", { name: "comparar Aurora 4" }).click();
  await page.getByRole("tab", { name: "Comparar · 1" }).click();
  await page.getByRole("button", { name: "+ modelo" }).click();
  const input = page.getByRole("combobox", { name: "buscar nome ou empresa" });
  await expect(input).toBeFocused();
  await input.press("ArrowDown");
  await expect(page.getByRole("option", { name: /Orca Think/ })).toHaveAttribute("aria-selected", "true");
  await input.press("Enter");
  await expect(page.getByRole("button", { name: "remover Orca Think" })).toBeVisible();
  await expect(page.locator("[data-radar]")).toHaveCount(2);
  await page.getByRole("button", { name: "+ modelo" }).click();
  await page.getByRole("combobox", { name: "buscar nome ou empresa" }).press("Escape");
  await expect(page.getByRole("listbox")).toHaveCount(0);
  await expect(page.getByRole("button", { name: "+ modelo" })).toBeFocused();
});
