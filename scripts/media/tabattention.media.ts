import { test } from "@playwright/test";
import { agentsAt, asking } from "../../e2e/agentsFixture";
import { MEETING } from "./data-alerts";
import { GITLAB } from "./data-forge";
import { fullScene, TABS } from "./scene";
import { NOW, settle } from "./stage";

const SHOT = process.env.CANTO_SHOT ?? "after";
const H = 3_600_000;

/** Fictitious events so Agenda, Gmail, GitHub, GitLab and Agents all carry a pending count. */
const INVITE = {
  id: "invite:evt-plan",
  title: "Planejamento do trimestre",
  start: new Date(NOW.getTime() + 2 * H).toISOString(),
  end: new Date(NOW.getTime() + 3 * H).toISOString(),
  all_day: false,
  location: "",
  meet: "",
  link: "https://calendar.example.com/e/plan",
  organizer: "Marina Teles",
  response: "needsAction",
};

const ORDER = ["agenda", "gmail", "github", "gitlab", "agents", "tasks"];
const GITLAB_ATTENTION = {
  ...GITLAB,
  review_requested: {
    ...GITLAB.review_requested,
    items: GITLAB.review_requested.items.map((item, i) =>
      i === 0 ? { ...item, created_at: new Date(NOW.getTime() - 52 * H).toISOString() } : item,
    ),
  },
};

const FIXED = {
  gitlab_lists: GITLAB_ATTENTION,
  alert_payload: [MEETING, INVITE],
  agents_list: asking(agentsAt(NOW), 1),
  mentions_unread: 0,
  "plugin:window|is_visible": true,
};

async function scene(browser: Parameters<typeof fullScene>[0], layout?: string) {
  const storage: Record<string, string> = { "canto.tabOrder": JSON.stringify(ORDER) };
  if (layout) storage["canto.tabLayout"] = layout;
  const page = await fullScene(browser, { knownTabs: [...TABS, "agents"], storage, fixed: FIXED });
  await settle(page, 900);
  await page.waitForTimeout(900);
  if (SHOT === "after") {
    await page.getByRole("tab", { name: /GitHub pendências/ }).waitFor({ timeout: 10_000 });
    await page.waitForFunction(() => document.querySelectorAll('[aria-label^="pendências:"]').length >= 4, null, { timeout: 10_000 });
    await settle(page, 500);
    await page.waitForTimeout(600);
  }
  return page;
}

test("tab attention before/after", async ({ browser }) => {
  const page = await scene(browser);
  await page.screenshot({ path: `docs/evidence/tab-attention/${SHOT}.png`, omitBackground: true, animations: "disabled" });
  if (SHOT === "after") {
    await page.screenshot({ path: "docs/prints/app/227-abas-pendencias.png", omitBackground: true, animations: "disabled" });
  }
  await page.context().close();
});

test("tab attention in the dock layout", async ({ browser }) => {
  const page = await scene(browser, "dock");
  if (SHOT === "after") {
    await page.screenshot({ path: "docs/evidence/tab-attention/after-dock.png", omitBackground: true, animations: "disabled" });
    await page.getByRole("button", { name: "todas as abas" }).click();
    await settle(page, 700);
    await page.waitForTimeout(500);
    await page.screenshot({ path: "docs/evidence/tab-attention/after-dock-grid.png", omitBackground: true, animations: "disabled" });
  }
  await page.context().close();
});
