import { expect, test } from "@playwright/test";
import { mockTauri } from "./mock";

const pad = (n: number) => String(n).padStart(2, "0");
const iso = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const today = iso(new Date());
const tomorrow = iso(new Date(new Date().getFullYear(), new Date().getMonth(), new Date().getDate() + 1));

const task = (id: string, title: string, extra: Record<string, unknown> = {}) => ({
  id,
  title,
  done: false,
  day: today,
  created_at: 1,
  updated_at: 1,
  ...extra,
});

async function seed(page: import("@playwright/test").Page, tasks: ReturnType<typeof task>[]) {
  await mockTauri(page);
  await page.addInitScript((items) => sessionStorage.setItem("e2e.tasks", JSON.stringify(items)), tasks);
  await page.goto("/");
  await expect(page.getByRole("tab", { name: "Tarefas" })).toHaveAttribute("aria-selected", "true");
}

test.beforeEach(({ page }) => {
  page.on("pageerror", (e) => {
    throw e;
  });
});

test("a task deferred to tomorrow leaves today's list and undo brings it back", async ({ page }) => {
  await seed(page, [task("t1", "Revisar o PR")]);
  await expect(page.getByText("Revisar o PR", { exact: true }).last()).toBeVisible();

  await page.getByRole("button", { name: "horário, repetição, prioridade e PR de Revisar o PR" }).click();
  const defer = page.getByRole("group", { name: "adiar Revisar o PR" });
  await expect(defer).toBeVisible();
  await defer.getByRole("button", { name: "adiar Revisar o PR 1 dia" }).click();

  await expect(page.getByText("Revisar o PR", { exact: true })).toHaveCount(0);
  await expect(page.getByText('tarefa "Revisar o PR" adiada para amanhã')).toBeVisible();
  const moved = await page.evaluate(() => JSON.parse(sessionStorage.getItem("e2e.tasks") ?? "[]")[0].day);
  expect(moved).toBe(tomorrow);

  await page.getByRole("button", { name: "desfazer" }).click();
  await expect(page.getByText("Revisar o PR", { exact: true }).last()).toBeVisible();
  const back = await page.evaluate(() => JSON.parse(sessionStorage.getItem("e2e.tasks") ?? "[]")[0].day);
  expect(back).toBe(today);
});

test("the list menu defers the day's open tasks to tomorrow with one undo", async ({ page }) => {
  await seed(page, [task("t1", "Revisar o PR"), task("t2", "Pagar a conta")]);
  await expect(page.getByText("Pagar a conta", { exact: true }).last()).toBeVisible();

  await page.getByRole("button", { name: "ações da lista" }).click();
  await page.getByRole("menuitem", { name: "adiar pendências para amanhã" }).click();

  await expect(page.getByText("Pagar a conta", { exact: true })).toHaveCount(0);
  await expect(page.getByText("2 tarefas adiadas para amanhã")).toBeVisible();
  const days = await page.evaluate(() => JSON.parse(sessionStorage.getItem("e2e.tasks") ?? "[]").map((t: { day: string }) => t.day));
  expect(days).toEqual([tomorrow, tomorrow]);

  await page.getByRole("button", { name: "desfazer" }).click();
  await expect(page.getByText("Pagar a conta", { exact: true }).last()).toBeVisible();
});
