import { expect, test, type Page } from "@playwright/test";
import { calls, goTab, mockTauri } from "./mock";

const DAY = "2026-10-09";
const task = (id: string, title: string, extra: Record<string, unknown> = {}) => ({ id, title, done: false, day: DAY, created_at: 1, updated_at: 1, ...extra });
const TASKS = [
  task("t0", "Revisar o PR do filtro de relatórios", { hora: "10:30", estimate_min: 45 }),
  task("t1", "Responder o time sobre a estimativa da migração"),
  task("t2", "Marcar consulta de rotina"),
];
const at = (h: number, m = 0) => new Date(2026, 9, 9, h, m).toISOString();
const event = (id: string, title: string, from: [number, number], to: [number, number]) => ({
  id,
  title,
  start: at(...from),
  end: at(...to),
  all_day: false,
  location: "",
  meet: "",
  link: "",
  response: "accepted",
});
// Busy morning from the evidence fixture: first free slot after 10:06 is 11:15, then 11:45.
const EVENTS = [event("plan", "Planejamento da sprint", [10, 0], [10, 45]), event("cafe", "Café com fornecedor", [10, 30], [11, 0])];

test.beforeEach(({ page }) => {
  page.on("pageerror", (e) => {
    throw e;
  });
});

async function openAgenda(page: Page) {
  await page.clock.setFixedTime(new Date(2026, 9, 9, 10, 6));
  await page.addInitScript((tasks) => sessionStorage.setItem("e2e.tasks", JSON.stringify(tasks)), TASKS);
  await mockTauri(page, { fixed: { agenda_today: EVENTS } });
  await page.goto("/");
  await goTab(page, "Agenda");
}

test("tray shows the proposed time and schedule all books both tasks in order", async ({ page }) => {
  await openAgenda(page);
  const tray = page.locator("section").filter({ hasText: "Sem horário" });
  await expect(tray.getByRole("button", { name: /Responder o time.*· 11:15/ })).toBeVisible();
  await expect(tray.getByRole("button", { name: /Marcar consulta de rotina.*· 11:45/ })).toBeVisible();

  await tray.getByRole("button", { name: "agendar todas (2)" }).click();
  await expect(tray).toHaveCount(0);
  await expect(page.getByText("2 tarefas agendadas no primeiro tempo livre")).toBeVisible();
  const sent = (await calls(page)).filter((c) => c.cmd === "task_set_schedule");
  expect(sent.map((c) => [c.args.id, c.args.time])).toEqual([
    ["t1", "11:15"],
    ["t2", "11:45"],
  ]);
});

test("one chip books only that task", async ({ page }) => {
  await openAgenda(page);
  const tray = page.locator("section").filter({ hasText: "Sem horário" });
  await tray.getByRole("button", { name: /Marcar consulta de rotina.*· 11:45/ }).click();
  await expect(tray.getByRole("button", { name: /Marcar consulta de rotina/ })).toHaveCount(0);
  await expect(tray.getByRole("button", { name: /Responder o time/ })).toBeVisible();
  const sent = (await calls(page)).filter((c) => c.cmd === "task_set_schedule");
  expect(sent.map((c) => [c.args.id, c.args.time])).toEqual([["t2", "11:45"]]);
});
