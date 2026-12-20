import { test, expect } from "@playwright/test";
import { goTab, mockTauri } from "./mock";

const h = (n: number) => new Date(Date.now() - n * 3_600_000).toISOString();
const it = (n: number, title: string) => ({ repo: "acme/atlas", number: n, reference: `acme/atlas#${n}`, title, url: `https://github.com/acme/atlas/pull/${n}`, created_at: h(3), updated_at: h(1), comments: 1, is_pr: true, draft: false, author: "ana" });
const e = { total: 0, items: [] };
test("a row menu near the bottom of the list opens upward and stays inside the window", async ({ page }) => {
  await mockTauri(page, { fixed: { github_status: { connected: true, login: "ana", source: "pat", device_flow: false },
    github_lists: { review_requested: e, others_prs: e, assigned: e, my_issues: e, my_prs: { total: 1, items: [it(143, "feat(preview): mini player")] } }, github_prs_checks: [] } });
  await page.goto("/"); await goTab(page, "GitHub");
  await page.setViewportSize({ width: 420, height: 640 });
  const row = page.getByText("feat(preview): mini player");
  await row.evaluate((el) => el.scrollIntoView({ block: "end" }));
  await row.hover({ position: { x: 4, y: 4 }, force: true });
  await page.getByRole("button", { name: /ações rápidas de feat/ }).click();
  const m = page.getByRole("menu"); const b = await m.boundingBox(); const bt = await page.getByRole("button", { name: /ações rápidas de feat/ }).boundingBox();
  expect(b!.y + b!.height).toBeLessThanOrEqual(bt!.y + 1);
  expect(b!.x).toBeGreaterThanOrEqual(0);
});
