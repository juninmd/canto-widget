import { test } from "@playwright/test";
import { NOTES, TASKS } from "./data-vault";
import { fullScene, openTab, TABS } from "./scene";
import { settle } from "./stage";
import { seedVault } from "./vault";

const SHOT = process.env.CANTO_SHOT ?? "after";
const TASK_TITLE = "Enviar relatório semanal";
const EVENT_TITLE = "Planejamento da sprint";

/** Fictitious notes from data-vault.ts carrying one task link and one agenda event link. */
const LINKED = NOTES.map((note) =>
  note.id === "n1"
    ? { ...note, link: { kind: "task" as const, id: "t3", label: TASK_TITLE } }
    : note.id === "n2"
      ? { ...note, link: { kind: "event" as const, id: "plan", label: EVENT_TITLE } }
      : note,
);

test("note link chip opens the exact task and event", async ({ browser }) => {
  const page = await fullScene(browser, {
    knownTabs: [...TABS, "gtasks"],
    before: (p) => seedVault(p, { tasks: TASKS, notes: LINKED }),
  });
  await openTab(page, "Notas", 1200);
  const taskChip = page.getByRole("button", { name: TASK_TITLE, exact: true });
  await taskChip.waitFor();
  await taskChip.click();
  await page.locator('[data-task-id="t3"]').waitFor();
  if (SHOT === "after") await page.locator('[data-task-details="t3"]').waitFor();
  await page.locator('[data-task-id="t3"]').evaluate((el) => el.scrollIntoView({ block: "start" }));
  await settle(page, 700);
  await page.waitForTimeout(300);
  await page.screenshot({ path: `docs/evidence/note-link-deeplink/${SHOT}.png`, omitBackground: true, animations: "disabled" });
  if (SHOT === "after") {
    await page.screenshot({
      path: "docs/prints/app/230-notas-vinculo-exato.png",
      omitBackground: true,
      animations: "disabled",
    });
    await openTab(page, "Notas", 900);
    const eventChip = page.getByRole("button", { name: EVENT_TITLE, exact: true });
    await eventChip.waitFor();
    await eventChip.click();
    const card = page.locator('[data-event-id="plan"]');
    await card.waitFor();
    await card.getByRole("button", { name: "abrir no Calendar" }).waitFor();
    await card.scrollIntoViewIfNeeded();
    await settle(page, 600);
    await page.waitForTimeout(300);
    await page.screenshot({
      path: "docs/evidence/note-link-deeplink/after-evento.png",
      omitBackground: true,
      animations: "disabled",
    });
  }
  await page.context().close();
});
