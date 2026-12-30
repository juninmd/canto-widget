import { expect, test, type Browser, type Page } from "@playwright/test";
import type { Note, Task } from "../../src/lib/api";
import { NOTES } from "./data-vault";
import { fullScene, openTab, TABS } from "./scene";
import { settle } from "./stage";
import { seedVault } from "./vault";

const SHOT = process.env.CANTO_SHOT ?? "after";
const DIR = "docs/evidence/task-find-any-day";
const TITLE = "Renovar o certificado SSL";
const DAY = "2026-12-18";
const AT = new Date(2026, 9, 9, 8, 0).getTime();

/** Fictitious task deferred to December; nothing on today's list points at it. */
const DEFERRED: Task = {
  id: "t-far",
  title: TITLE,
  done: false,
  day: DAY,
  created_at: AT,
  updated_at: AT,
  hora: "11:00",
  priority: "high",
  estimate_min: 30,
  subtasks: [
    { id: "s-far-1", title: "Emitir a nova chave no painel", done: true },
    { id: "s-far-2", title: "Trocar o arquivo no servidor", done: false },
  ],
};

const LINKED: Note[] = NOTES.map((note) =>
  note.id === "n1" ? { ...note, link: { kind: "task", id: DEFERRED.id, label: TITLE } } : note,
);

/** Fictitious note n1 from data-vault.ts, linked to the deferred task; clock frozen at 2026-10-09T10:06. */
function scene(browser: Browser) {
  return fullScene(browser, {
    knownTabs: [...TABS, "planner"],
    fixed: { clip_list: { items: [], max_pinned: 100 } },
    before: (p) => seedVault(p, { tasks: [DEFERRED], notes: LINKED }),
  });
}

async function shot(page: Page, name: string) {
  await page.screenshot({ path: `${DIR}/${name}.png`, omitBackground: true, animations: "disabled" });
}

test("note link chip opens a deferred task on its planner day", async ({ browser }) => {
  const page = await scene(browser);
  await openTab(page, "Notas", 1200);
  const chip = page.getByRole("button", { name: TITLE, exact: true });
  await chip.waitFor();
  await chip.click();
  if (SHOT === "after") {
    await expect(page.getByRole("tab", { name: "Planejador" })).toHaveAttribute("aria-selected", "true");
    await expect(page.locator('[data-task-details="t-far"]')).toBeVisible();
    await page.locator('[data-task-id="t-far"]').evaluate((el) => el.scrollIntoView({ block: "start" }));
  } else {
    await expect(page.getByRole("tab", { name: "Tarefas" })).toHaveAttribute("aria-selected", "true");
    await expect(page.locator('[data-task-details="t-far"]')).toHaveCount(0);
  }
  await settle(page, 700);
  await page.waitForTimeout(300);
  await shot(page, SHOT);
  await page.context().close();
});

test("Ctrl+K finds the same deferred task and jumps to its planner day", async ({ browser }) => {
  const page = await scene(browser);
  await openTab(page, "Tarefas", 600);
  await page.keyboard.press("ControlOrMeta+K");
  const dialog = page.getByRole("dialog", { name: "busca global" });
  await dialog.waitFor();
  await settle(page, 300);
  await dialog.getByRole("searchbox", { name: "busca global" }).fill("certificado");
  await settle(page, 900);
  const row = dialog.getByRole("button", { name: TITLE, exact: true });
  if (SHOT === "after") await expect(row).toBeVisible();
  else await expect(dialog.getByRole("status")).toHaveText("nada encontrado");
  await settle(page, 300);
  await shot(page, `${SHOT}-busca`);
  if (SHOT === "after") {
    await row.click();
    await expect(page.getByRole("tab", { name: "Planejador" })).toHaveAttribute("aria-selected", "true");
    await expect(page.locator('[data-task-details="t-far"]')).toBeVisible();
    await settle(page, 700);
    await page.waitForTimeout(300);
    await shot(page, "after-busca-aberta");
  }
  await page.context().close();
});
