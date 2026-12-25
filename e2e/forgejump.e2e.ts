import { expect, test, type Page } from "@playwright/test";
import { goTab, mockTauri } from "./mock";

/** Fictitious data only (public repository). */
const now = Date.now();
const none = { total: 0, items: [], fetched_at: now };
const items = Array.from({ length: 24 }, (_, i) => ({
  repo: "acme/atlas",
  number: 500 - i,
  reference: `acme/atlas#${500 - i}`,
  title: `Etapa ${i + 1} da migração`,
  url: `https://github.com/acme/atlas/pull/${500 - i}`,
  created_at: new Date(now - 90 * 3_600_000).toISOString(),
  updated_at: new Date(now - i * 60_000).toISOString(),
  comments: 0,
  is_pr: true,
  draft: false,
  author: "ana",
}));

async function openForge(page: Page) {
  await mockTauri(page, {
    fixed: {
      github_status: { connected: true, login: "voce", source: "pat", device_flow: true },
      github_lists: { review_requested: { ...none, total: 24, items }, others_prs: none, assigned: none, my_prs: none, my_issues: none },
      github_prs_checks: [],
      mentions_unread: 0,
    },
  });
  await page.goto("/");
  await goTab(page, "GitHub");
  await expect(page.getByText("Etapa 1 da migração").first()).toBeVisible();
}

test("/ opens the jump dialog with the keyboard inside it, and the arrows keep the chosen row in view", async ({ page }) => {
  await openForge(page);
  await page.keyboard.press("/");
  const dialog = page.getByRole("dialog", { name: "Buscar PR, MR ou issue" });
  const box = dialog.getByLabel("Buscar PR, MR ou issue");
  await expect(box).toBeFocused();
  for (let i = 0; i < 16; i++) await page.keyboard.press("ArrowDown");
  const chosen = dialog.getByRole("option", { selected: true });
  await expect(chosen).toContainText("Etapa 17 da migração");
  await expect(chosen).toBeInViewport({ ratio: 1 });
  await expect(box).toHaveAttribute("aria-activedescendant", (await chosen.getAttribute("id")) ?? "");
});

test("Ctrl+K on a forge tab opens the global search alone", async ({ page }) => {
  await openForge(page);
  await page.keyboard.press("Control+k");
  await expect(page.getByRole("dialog", { name: "busca global" })).toBeVisible();
  await expect(page.getByRole("dialog")).toHaveCount(1);
});
