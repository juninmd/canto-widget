import { expect, test, type Page } from "@playwright/test";
import { goTab, mockTauri } from "./mock";

const DAY = "2026-10-09";
const task = (id: string, title: string) => ({ id, title, done: false, day: DAY, created_at: 1, updated_at: 1 });
const TASKS = [
  task("t0", "Revisar o PR do filtro de relatórios"),
  task("t1", "Responder o time sobre a estimativa da migração"),
];
const INVITE = {
  id: "invite-planning",
  title: "Planejamento da sprint",
  start: new Date(2026, 9, 9, 0, 0).toISOString(),
  end: new Date(2026, 9, 9, 23, 59).toISOString(),
  all_day: true,
  location: "",
  meet: "",
  link: "",
  response: "needsAction",
};

test.beforeEach(({ page }) => {
  page.on("pageerror", (e) => {
    throw e;
  });
});

async function openHome(page: Page, folds: string[], agenda = [INVITE]) {
  await page.clock.setFixedTime(new Date(2026, 9, 9, 10, 6));
  await page.addInitScript((tasks) => sessionStorage.setItem("e2e.tasks", JSON.stringify(tasks)), TASKS);
  await page.addInitScript((closed) => localStorage.setItem("canto.fold.brief", JSON.stringify(closed)), folds);
  await mockTauri(page, { fixed: { agenda_today: agenda } });
  await page.goto("/");
  await goTab(page, "Home");
}

test("a stat click opens its own folded block and leaves the other folds alone", async ({ page }) => {
  await openHome(page, ["tasks", "agenda"]);
  await expect(page.locator("#fold-brief-tasks-header")).toHaveAttribute("aria-expanded", "false");
  await page.getByRole("group", { name: "Ir para o bloco" }).getByRole("button", { name: /tarefas/i }).click();
  await expect(page.locator("#fold-brief-tasks-header")).toHaveAttribute("aria-expanded", "true");
  await expect(page.getByText("Revisar o PR do filtro de relatórios")).toBeVisible();
  await expect(page.locator("#fold-brief-tasks-panel")).not.toHaveAttribute("inert");
  await expect(page.locator("#fold-brief-agenda-header")).toHaveAttribute("aria-expanded", "false");
  await expect(page.locator("#fold-brief-agenda-panel")).toHaveAttribute("inert");
});

test("the meetings stat counts an unanswered invite and opens the Agenda block", async ({ page }) => {
  await openHome(page, ["tasks", "agenda"]);
  const stats = page.getByRole("group", { name: "Ir para o bloco" });
  const meetings = stats.getByRole("button", { name: /reuniões/i });
  await expect(meetings).toBeEnabled();
  await expect(meetings).toContainText("1");
  await meetings.click();
  await expect(page.locator("#fold-brief-agenda-header")).toHaveAttribute("aria-expanded", "true");
  await expect(page.locator("#fold-brief-agenda-panel")).not.toHaveAttribute("inert");
  await expect(page.getByText("Planejamento da sprint")).toBeVisible();
  await expect(page.getByText("sem resposta")).toBeVisible();
  await expect(page.locator("#fold-brief-tasks-header")).toHaveAttribute("aria-expanded", "false");
});
