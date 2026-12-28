import { test } from "@playwright/test";
import type { AgendaItem } from "../../src/lib/api";
import { seedAgenda } from "./data-agenda";
import { fullScene, openTab } from "./scene";
import { settle } from "./stage";

const INVITE: AgendaItem = {
  id: "invite-planning",
  title: "Planejamento da sprint",
  start: new Date(2026, 9, 9, 0, 0).toISOString(),
  end: new Date(2026, 9, 9, 23, 59).toISOString(),
  all_day: true,
  location: "",
  meet: "",
  link: "https://calendar.google.com/calendar/event?eid=demo",
  response: "needsAction",
};

/** Fictitious Home from data-vault.ts and data-ops.ts: folded blocks and a single unanswered invite. */
test("Home stat opens the folded block", async ({ browser }) => {
  const page = await fullScene(browser, {
    storage: { "canto.fold.brief": JSON.stringify(["tasks", "agenda"]) },
    before: (p) => seedAgenda(p, [INVITE]),
  });
  await openTab(page, "Home");
  await settle(page, 700);
  const shots = process.env.CANTO_SHOT ?? "after";
  const stats = page.getByRole("group", { name: "Ir para o bloco" });
  await stats.getByRole("button", { name: /tarefas/i }).click();
  await settle(page, 700);
  await page.waitForTimeout(300);
  const shot = shots === "before" ? "before" : "after";
  await page.screenshot({ path: `docs/evidence/brief-stat-jump/${shot}.png`, omitBackground: true });
  if (shots === "after") {
    await page.screenshot({ path: "docs/prints/app/202-resumo-atalhos-blocos.png", omitBackground: true });
    await stats.getByRole("button", { name: /reuniões/i }).click();
    await settle(page, 700);
    await page.waitForTimeout(300);
    await page.screenshot({ path: "docs/evidence/brief-stat-jump/after-invites.png", omitBackground: true });
  }
  await page.close();
});
