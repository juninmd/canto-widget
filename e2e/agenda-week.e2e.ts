import { expect, test, type Page } from "@playwright/test";
import { EVENTS, seedAgenda } from "../scripts/media/data-agenda";
import { calls, goTab, mockTauri } from "./mock";

const MONDAY = "2026-10-05";

async function openWeek(page: Page) {
  await page.clock.setFixedTime(new Date(2026, 9, 9, 10, 6));
  await mockTauri(page, { fixed: { agenda_today: [] } });
  await seedAgenda(page, EVENTS);
  await page.goto("/");
  await goTab(page, "Agenda");
  await page.getByRole("button", { name: "Semana", exact: true }).click();
}

test.beforeEach(({ page }) => {
  page.on("pageerror", (e) => {
    throw e;
  });
});

test("Semana shows the seven days, fetches the week window and opens a picked day or event in Hoje", async ({ page }) => {
  await openWeek(page);
  const days = page.locator("[data-week-day]");
  await expect(days).toHaveCount(7);
  await expect(page.getByRole("button", { name: "Semana", exact: true })).toHaveAttribute("aria-pressed", "true");
  const tuesday = page.locator('[data-week-column="2026-10-06"]');
  const wednesday = page.locator('[data-week-column="2026-10-07"]');
  await expect(tuesday.getByText("Reunião de produto")).toBeVisible();
  await expect(wednesday.getByText("Feira de tecnologia")).toBeVisible();
  await expect(wednesday.getByText("Reunião de produto")).toHaveCount(0);

  const week = (await calls(page)).filter((c) => c.cmd === "agenda_today").at(-1)!;
  expect([week.args.timeMin, week.args.timeMax]).toEqual([
    new Date(2026, 9, 5, 0, 0, 0).toISOString(),
    new Date(2026, 9, 11, 23, 59, 59).toISOString(),
  ]);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth)).toBe(true);
  expect(await page.locator("[data-week-day]").first().getAttribute("data-week-day")).toBe(MONDAY);

  await page.locator('[data-week-day="2026-10-06"]').click();
  await expect(page.getByRole("button", { name: "Hoje", exact: true })).toHaveAttribute("aria-pressed", "true");
  await expect(page.getByLabel("Escolher o dia da agenda")).toHaveValue("2026-10-06");
  await expect(page.getByRole("button", { name: /^Reunião de produto/ })).toBeVisible();

  await page.getByRole("button", { name: "Semana", exact: true }).click();
  await page.getByRole("button", { name: "11:00 Reunião de produto", exact: true }).click();
  await expect(page.getByRole("button", { name: "Hoje", exact: true })).toHaveAttribute("aria-pressed", "true");
  await expect(page.getByLabel("Escolher o dia da agenda")).toHaveValue("2026-10-06");
  await expect(page.getByRole("button", { name: /^Reunião de produto/ })).toHaveAttribute("aria-expanded", "true");
  await expect(page.getByText("Sala Atlas").first()).toBeVisible();
  await expect(page.getByRole("button", { name: "abrir no Calendar" })).toBeVisible();
});

test("week arrows move a week at a time and hoje brings the current week back", async ({ page }) => {
  await openWeek(page);
  await page.getByRole("button", { name: "próxima semana" }).click();
  await expect(page.getByText("Retrospectiva do mês")).toBeVisible();
  const next = (await calls(page)).filter((c) => c.cmd === "agenda_today").at(-1)!;
  expect([next.args.timeMin, next.args.timeMax]).toEqual([
    new Date(2026, 9, 12, 0, 0, 0).toISOString(),
    new Date(2026, 9, 18, 23, 59, 59).toISOString(),
  ]);
  await page.getByRole("button", { name: "hoje", exact: true }).click();
  await expect(page.getByText("Reunião de produto")).toBeVisible();
});

test("privacy mode blurs week titles and places while keeping times sharp", async ({ page }) => {
  await openWeek(page);
  await page.getByRole("button", { name: "ativar modo privacidade" }).click();
  const tuesday = page.locator('[data-week-column="2026-10-06"]');
  await expect(tuesday.getByText("Reunião de produto")).toHaveClass(/blur-sm/);
  await expect(tuesday.getByText("Sala Atlas")).toHaveClass(/blur-sm/);
  await expect(tuesday.getByText("11:00")).not.toHaveClass(/blur-sm/);
  const chip = page.getByRole("button", { name: "11:00", exact: true });
  await expect(chip).not.toHaveAttribute("title");
});
