import { expect, test, type Page } from "@playwright/test";
import { mockTauri } from "./mock";

// The real pop-up never grows past 640px (`ALERT_HEIGHT` in window/mod.rs): the tab list must scroll, not push the card out.
test.use({ deviceScaleFactor: 2, viewport: { width: 520, height: 640 } });

/** Fictitious alerts only: five GitHub PRs, three GitLab MRs and four meetings, the case of a busy morning. */
export function manyAlerts(now = Date.now()): Record<string, unknown>[] {
  const base = { end: "", all_day: false, location: "", meet: "" };
  const gh = (n: number) => ({ ...base, id: `pr:comment:acme/atlas#${n}`, title: `Ajusta o módulo ${n}`, start: new Date(now - n * 60_000).toISOString(), link: `https://github.com/acme/atlas/pull/${n}`, tag: "comment", organizer: "ana-exemplo", description: "Novo comentário." });
  const gl = (n: number) => ({ ...base, id: `pr:comment:acme/borealis!${n}`, title: `Corrige a fila ${n}`, start: new Date(now - n * 60_000).toISOString(), link: `https://gitlab.com/acme/borealis/-/merge_requests/${n}`, tag: "comment", organizer: "bia-exemplo", description: "Novo comentário." });
  const meet = (n: number) => ({ ...base, id: `evt-${n}`, title: ["Academia", "Café da manhã", "Foco", "Trabalho"][n]!, start: new Date(now + (n + 1) * 60 * 60_000).toISOString(), end: new Date(now + (n + 2) * 60 * 60_000).toISOString(), link: "", guests: 0 });
  return [...[1, 2, 3, 4, 5].map(gh), ...[1, 2, 3].map(gl), ...[0, 1, 2, 3].map(meet)];
}

async function ring(page: Page, pick?: string) {
  await mockTauri(page, { fixed: { alert_payload: manyAlerts() } });
  await page.addInitScript(() => localStorage.setItem("canto.alerts.display", JSON.stringify({ mode: "card", layout: "v" })));
  await page.goto("/?alert");
  const dialog = page.getByRole("alertdialog");
  await expect(dialog).toBeVisible();
  if (pick) await dialog.locator("button[data-id]", { hasText: pick }).first().click();
  return dialog;
}

test("with many alerts the vertical tab list scrolls inside the card, which stays inside the window", async ({ page }) => {
  const dialog = await ring(page);
  const box = await dialog.boundingBox();
  expect(box!.y).toBeGreaterThanOrEqual(0);
  expect(box!.height).toBeLessThanOrEqual(640);

  const list = dialog.getByRole("group", { name: "avisos pendentes" });
  const m = await list.evaluate((el) => ({ scroll: el.scrollHeight, client: el.clientHeight, overflow: getComputedStyle(el).overflowY }));
  expect(m.scroll).toBeGreaterThan(m.client);
  expect(m.overflow).toBe("auto");

  await list.hover();
  await page.mouse.wheel(0, 2000);
  const last = dialog.locator("button[data-id]").last();
  await expect(last).toBeInViewport();
});

test("the calendar card keeps its actions right under the details when the tab list is long", async ({ page }) => {
  const dialog = await ring(page, "Café da manhã");
  const detail = dialog.locator("[data-detail]");
  const actions = detail.getByRole("button", { name: "adiar 10 min" });
  const heading = detail.getByRole("heading", { name: "Café da manhã" });
  const gap = (await actions.boundingBox())!.y - (await heading.boundingBox())!.y;
  expect(gap).toBeLessThan(220);
  await page.screenshot({ path: test.info().outputPath("agenda.png") });
});
