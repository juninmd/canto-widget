import { expect, test } from "@playwright/test";
import { calls, mockTauri } from "./mock";

test.use({ deviceScaleFactor: 2 });

test("the quick-add preview shows parsed tokens and never changes creation", async ({ page }) => {
  await page.clock.setFixedTime(new Date(2026, 9, 9, 10, 6));
  await mockTauri(page, { fixed: { tasks_for_day: [], tasks_range: [] } });
  await page.goto("/");

  const field = page.getByPlaceholder(/nova tarefa/);
  const preview = page.getByRole("status", { name: "será criada:" });

  await field.fill("Enviar relatório");
  await expect(preview).toHaveCount(0);

  await field.fill("Enviar relatório amanhã às 14h30 !alta");
  await expect(preview).toBeVisible();
  await expect(preview).toContainText("sáb., 10/10");
  await expect(preview).toContainText("14:30");
  await expect(preview).toContainText("alta");

  await field.fill("");
  await expect(preview).toHaveCount(0);

  await field.fill("Enviar relatório amanhã às 14h30 !alta");
  await field.press("Enter");
  await expect
    .poll(async () => (await calls(page)).filter((c) => c.cmd === "task_add").map((c) => c.args))
    .toEqual([{ title: "Enviar relatório", day: "2026-10-10" }]);

  const logged = await calls(page);
  expect(logged.find((c) => c.cmd === "task_set_schedule")?.args).toMatchObject({ time: "14:30" });
  expect(logged.find((c) => c.cmd === "task_set_priority")?.args).toMatchObject({ priority: "high" });
  await expect(field).toHaveValue("");
});
