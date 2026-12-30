import { expect, test, type Page } from "@playwright/test";
import type { AgendaItem } from "../src/lib/api";
import { calls, goTab, mockTauri } from "./mock";

const MONDAY = "2026-10-05";
const at = (day: number, h: number, m = 0) => new Date(2026, 9, day, h, m).toISOString();
const event = (id: string, title: string, day: number, from: [number, number], to: [number, number], extra: Partial<AgendaItem> = {}): AgendaItem => ({
  id,
  title,
  start: at(day, ...from),
  end: at(day, ...to),
  all_day: false,
  location: "",
  meet: "",
  link: "",
  response: "accepted",
  ...extra,
});
const EVENTS: AgendaItem[] = [
  event("mon", "Revisão semanal", 5, [9, 0], [9, 45], { meet: "https://meet.example.com/abc-defg-hij" }),
  event("tue", "Reunião de produto", 6, [14, 0], [15, 0], { location: "Sala Atlas", link: "https://calendar.example.com/e/demo", description: "Pauta da semana" }),
  { ...event("fair", "Feira de tecnologia", 7, [0, 0], [23, 59]), all_day: true },
  event("next", "Retrospectiva", 12, [9, 0], [10, 0]),
];

async function seedRangeAgenda(page: Page, events: AgendaItem[] = EVENTS) {
  await page.addInitScript((list: AgendaItem[]) => {
    const w = window as unknown as { __TAURI_INTERNALS__: { invoke: (cmd: string, args?: Record<string, string>) => Promise<unknown> } };
    const base = w.__TAURI_INTERNALS__.invoke;
    w.__TAURI_INTERNALS__.invoke = async (cmd, args = {}) => {
      if (cmd === "agenda_today") {
        await base(cmd, args);
        const from = Date.parse(args.timeMin!);
        const to = Date.parse(args.timeMax!);
        return list.filter((e) => Date.parse(e.start) < to && Date.parse(e.end) > from);
      }
      return base(cmd, args);
    };
  }, events);
}

async function openWeek(page: Page) {
  await page.clock.setFixedTime(new Date(2026, 9, 9, 10, 6));
  await mockTauri(page, { fixed: { agenda_today: [] } });
  await seedRangeAgenda(page);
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
  await page.getByRole("button", { name: "14:00 Reunião de produto", exact: true }).click();
  await expect(page.getByRole("button", { name: "Hoje", exact: true })).toHaveAttribute("aria-pressed", "true");
  await expect(page.getByLabel("Escolher o dia da agenda")).toHaveValue("2026-10-06");
  await expect(page.getByRole("button", { name: /^Reunião de produto/ })).toHaveAttribute("aria-expanded", "true");
  await expect(page.getByText("Sala Atlas").first()).toBeVisible();
});

test("week arrows move a week at a time and hoje brings the current week back", async ({ page }) => {
  await openWeek(page);
  await page.getByRole("button", { name: "próxima semana" }).click();
  await expect(page.getByText("Retrospectiva")).toBeVisible();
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
  await expect(tuesday.getByText("14:00")).not.toHaveClass(/blur-sm/);
  const chip = page.getByRole("button", { name: "14:00", exact: true });
  await expect(chip).not.toHaveAttribute("title");
});
