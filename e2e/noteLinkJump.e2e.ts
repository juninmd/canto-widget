import { expect, test, type Page } from "@playwright/test";
import { goTab, mockTauri } from "./mock";

const DAY = "2026-09-09";
const task = (id: string, title: string, extra: object = {}) => ({
  id,
  title,
  done: false,
  day: DAY,
  created_at: 1,
  updated_at: 1,
  ...extra,
});
const note = (id: string, title: string, link: { kind: "task" | "event"; id: string; label: string }) => ({
  id,
  title,
  body: "nota vinculada",
  tags: [],
  created_at: 1,
  updated_at: 2,
  link,
});
const event = (id: string, title: string, extra: object = {}) => ({
  id,
  title,
  start: new Date().toISOString(),
  end: new Date(Date.now() + 3_600_000).toISOString(),
  all_day: false,
  location: "Sala Orion",
  meet: "",
  link: "https://calendar.example.com/e/demo",
  description: "Pauta da reunião",
  ...extra,
});

const KNOWN = [
  "tasks", "notes", "clipboard", "agenda", "routines", "planner", "gtasks", "gmail", "gdrive", "contacts",
  "github", "gitlab", "status", "agents", "models", "activity", "weather", "map", "market", "system", "dev", "steam", "reads",
];

const EMPTY = {
  notes_search: { total: 0, items: [] },
  tasks_for_day: [],
  task_find: [],
  agenda_today: [],
  clip_list: { items: [], max_pinned: 100 },
  transcripts_list: [],
  routines_list: [],
  alert_payload: [],
  reads_get: { feeds: [], items: [], fetched_at: 0 },
  gmail_summary: { unread: 0, important: [] },
  gdrive_list: { files: [], next: "" },
  contacts_list: { total: 0, items: [] },
};

async function open(page: Page, fixed: Record<string, unknown>, notes: unknown[]) {
  await mockTauri(page, { hiddenTabs: [], knownTabs: KNOWN, notes: notes as never, fixed: { ...EMPTY, ...fixed } });
  await page.goto("/");
  await expect(page.getByRole("tab", { name: "Tarefas" })).toHaveAttribute("aria-selected", "true");
}

test.beforeEach(({ page }) => {
  page.on("pageerror", (e) => {
    throw e;
  });
});

test("clicking a task link opens that exact task's details on Tasks", async ({ page }) => {
  await open(
    page,
    { tasks_for_day: [task("t1", "Revisar relatório", { hora: "10:30" }), task("t2", "Ligar para o banco")] },
    [note("n1", "Ata do dia", { kind: "task", id: "t1", label: "Revisar relatório" })],
  );
  await goTab(page, "Notas");
  await page.getByRole("button", { name: "Revisar relatório", exact: true }).click();
  await expect(page.getByRole("tab", { name: "Tarefas" })).toHaveAttribute("aria-selected", "true");
  await expect(page.locator('[data-task-details="t1"]')).toBeVisible();
  await expect(page.locator('[data-task-details="t2"]')).toHaveCount(0);
});

test("clicking a completed task's link opens it inside the done group", async ({ page }) => {
  await open(
    page,
    { tasks_for_day: [task("t1", "Enviar relatório", { done: true })] },
    [note("n1", "Fechamento", { kind: "task", id: "t1", label: "Enviar relatório" })],
  );
  await goTab(page, "Notas");
  await page.getByRole("button", { name: "Enviar relatório", exact: true }).click();
  await expect(page.getByRole("button", { name: "concluídas · 1" })).toHaveAttribute("aria-expanded", "true");
  await expect(page.locator('[data-task-details="t1"]')).toBeVisible();
});

test("clicking an agenda link opens that exact event with its details", async ({ page }) => {
  await open(
    page,
    { agenda_today: [event("e1", "Revisão de arquitetura")] },
    [note("n1", "Reunião", { kind: "event", id: "e1", label: "Revisão de arquitetura" })],
  );
  await goTab(page, "Notas");
  await page.getByRole("button", { name: "Revisão de arquitetura", exact: true }).click();
  await expect(page.getByRole("tab", { name: "Agenda" })).toHaveAttribute("aria-selected", "true");
  const card = page.locator('[data-event-id="e1"]');
  await expect(card).toBeVisible();
  await expect(card.getByRole("button", { name: "abrir no Calendar" })).toBeVisible();
  await expect(card.getByText("Pauta da reunião")).toBeVisible();
});

test("a task moved to another day opens on the Planner at that day", async ({ page }) => {
  const moved = task("p1", "Preparar a retro", { day: "2026-09-10" });
  await open(
    page,
    { task_find: [moved], tasks_range: [{ day: moved.day, tasks: [moved] }] },
    [note("n1", "Retro", { kind: "task", id: "p1", label: "Preparar a retro" })],
  );
  await goTab(page, "Notas");
  await page.getByRole("button", { name: "Preparar a retro", exact: true }).click();
  await expect(page.getByRole("tab", { name: "Planejador" })).toHaveAttribute("aria-selected", "true");
  await expect(page.locator('[data-task-details="p1"]')).toBeVisible();
});

test("a task deferred to another month opens on the Planner at that day", async ({ page }) => {
  const deferred = task("far", "Renovar o certificado", { day: "2026-12-18" });
  await open(
    page,
    { task_find: [deferred], tasks_range: [{ day: deferred.day, tasks: [deferred] }] },
    [note("n1", "Certificados", { kind: "task", id: "far", label: "Renovar o certificado" })],
  );
  await goTab(page, "Notas");
  await page.getByRole("button", { name: "Renovar o certificado", exact: true }).click();
  await expect(page.getByRole("tab", { name: "Planejador" })).toHaveAttribute("aria-selected", "true");
  await expect(page.locator('[data-task-details="far"]')).toBeVisible();
});

test("a deleted link degrades to the plain tab without crashing", async ({ page }) => {
  await open(page, {}, [
    note("n1", "Tarefa sumida", { kind: "task", id: "gone", label: "Tarefa apagada" }),
    note("n2", "Evento sumido", { kind: "event", id: "gone-e", label: "Evento apagado" }),
  ]);
  await goTab(page, "Notas");
  await page.getByRole("button", { name: "Tarefa apagada", exact: true }).click();
  await expect(page.getByRole("tab", { name: "Tarefas" })).toHaveAttribute("aria-selected", "true");
  await expect(page.locator("[data-task-details]")).toHaveCount(0);
  await goTab(page, "Notas");
  await page.getByRole("button", { name: "Evento apagado", exact: true }).click();
  await expect(page.getByRole("tab", { name: "Agenda" })).toHaveAttribute("aria-selected", "true");
  await expect(page.locator("[data-event-id]")).toHaveCount(0);
});
