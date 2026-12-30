import { expect, test, type Page } from "@playwright/test";
import { mockTauri } from "./mock";

const H = 3_600_000;
const ago = (h: number) => new Date(Date.now() - h * H).toISOString();
const item = (repo: string, number: number, extra: Record<string, unknown> = {}) => ({
  repo,
  number,
  reference: `${repo}#${number}`,
  title: `PR ${number}`,
  url: `https://github.com/${repo}/pull/${number}`,
  created_at: ago(3),
  updated_at: ago(1),
  comments: 0,
  is_pr: true,
  draft: false,
  author: "ana",
  ...extra,
});
const empty = { total: 0, items: [] };
const lists = (patch: Record<string, unknown> = {}) => ({
  review_requested: empty,
  others_prs: empty,
  assigned: empty,
  my_prs: empty,
  my_issues: empty,
  ...patch,
});
const alertBase = { end: "", all_day: false, location: "", meet: "", link: "", start: new Date(Date.now() + H).toISOString() };
const DATA = {
  github_status: { connected: true, login: "eu-demo", source: "token", device_flow: false },
  github_lists: lists({
    review_requested: { total: 1, items: [item("acme/atlas", 1, { created_at: ago(55) })] },
    my_prs: { total: 1, items: [item("acme/atlas", 2)] },
  }),
  github_prs_checks: [{ repo: "acme/atlas", number: 2, status: "failure" }],
  gitlab_status: { connected: true, username: "eu.demo", base_url: "https://gitlab.example.com" },
  gitlab_lists: lists({
    review_requested: {
      total: 1,
      items: [{ ...item("platform/portal", 5, { created_at: ago(52) }), reference: "platform/portal!5", url: "https://gitlab.example.com/platform/portal/-/merge_requests/5" }],
    },
  }),
  gmail_summary: { unread: 27, important: [] },
  alert_payload: [
    { ...alertBase, id: "invite:evt-plan", title: "Planejamento do trimestre", organizer: "Marina Teles" },
    { ...alertBase, id: "evt-arch", title: "Revisão de arquitetura", organizer: "Ana Exemplo" },
  ],
  agents_list: {
    accounts: [{ id: "a1", tool: "claude", tool_name: "Claude Code", name: "trabalho", place: "~/.claude-trabalho", on: true, meters: [], error: "", own_status_line: false }],
    sessions: [{ account: "a1", project: "loja-web", state: "waiting", at: Date.now(), news: true }],
  },
  mentions_unread: 0,
  tasks_for_day: [],
  market_get: { quotes: [], fetched_at: 0, error: null },
  "plugin:window|is_visible": true,
};

const ORDER = ["agenda", "gmail", "github", "gitlab", "agents", "tasks"];
const KNOWN = [
  "tasks", "notes", "clipboard", "agenda", "routines", "planner", "gtasks", "gmail", "gdrive", "contacts",
  "github", "gitlab", "status", "agents", "models", "activity", "weather", "map", "market", "system", "dev", "steam", "reads",
];

async function setup(page: Page, opts: { order?: string[]; layout?: string; mobile?: boolean } = {}) {
  await page.addInitScript(([order, layout]) => {
    if (order) localStorage.setItem("canto.tabOrder", JSON.stringify(order));
    if (layout) localStorage.setItem("canto.tabLayout", layout);
  }, [opts.order ?? ORDER, opts.layout ?? null] as const);
  await mockTauri(page, { hiddenTabs: [], knownTabs: KNOWN, fixed: DATA });
  await page.goto(opts.mobile ? "/?mobile" : "/");
  await expect(page.getByRole("tablist").first()).toBeVisible();
}

test("the horizontal bar, overflow menu and vertical rail show live attention counts", async ({ page }) => {
  await setup(page);
  for (const name of ["Agenda pendências: 2", "Gmail pendências: 27", "GitHub pendências: 2", "GitLab pendências: 1"]) {
    await expect(page.getByRole("tab", { name, exact: true })).toBeVisible();
  }
  await expect(page.getByRole("tab", { name: "Tarefas", exact: true })).toHaveCount(0);
  await page.getByRole("button", { name: /^mais/ }).click();
  await expect(page.getByRole("menuitem", { name: /Agentes pendências: 1/ })).toBeVisible();
});

test("the dock layout and its grid keep the counts on the icons", async ({ page }) => {
  await setup(page, { layout: "dock" });
  for (const name of ["Agenda pendências: 2", "Gmail pendências: 27", "GitHub pendências: 2", "GitLab pendências: 1"]) {
    await expect(page.getByRole("tab", { name, exact: true })).toBeVisible();
  }
  await page.getByRole("button", { name: "todas as abas" }).click();
  const grid = page.getByRole("dialog", { name: "todas as abas" });
  await expect(grid.getByRole("button", { name: "Agentes pendências: 1" })).toBeVisible();
  await expect(grid.getByRole("button", { name: "Tarefas", exact: true })).toBeVisible();
});

test("the vertical rail names pending tabs", async ({ page }) => {
  await setup(page, { layout: "vertical" });
  await expect(page.getByRole("tab", { name: "Agenda pendências: 2", exact: true })).toBeVisible();
  await expect(page.getByRole("tab", { name: "GitHub pendências: 2", exact: true })).toBeVisible();
  await expect(page.getByRole("tab", { name: "Tarefas", exact: true })).toBeVisible();
});

test("the phone bar and its sheet show the same badges", async ({ page }) => {
  await setup(page, { mobile: true, order: ["agenda", "gmail", "github", "tasks", "gitlab"] });
  await expect(page.getByRole("tab", { name: "Agenda pendências: 2", exact: true })).toBeVisible();
  await expect(page.getByRole("tab", { name: "Gmail pendências: 27", exact: true })).toBeVisible();
  await expect(page.getByRole("tab", { name: "GitHub pendências: 2", exact: true })).toBeVisible();
  await page.locator('nav button[aria-haspopup="dialog"]').click();
  await expect(page.getByRole("dialog").getByRole("button", { name: "GitLab pendências: 1" })).toBeVisible();
});

test("privacy mode hides every badge and turning it off brings them back", async ({ page }) => {
  await setup(page);
  await expect(page.getByRole("tab", { name: "GitHub pendências: 2", exact: true })).toBeVisible();
  await page.getByRole("button", { name: "ativar modo privacidade" }).click();
  await expect(page.getByRole("tab", { name: "GitHub", exact: true })).toBeVisible();
  await expect(page.getByRole("tab", { name: /pendências/ })).toHaveCount(0);
  await expect(page.getByRole("button", { name: /^mais/ }).locator("span.rounded-full")).toHaveCount(0);
  await page.getByRole("button", { name: "desativar modo privacidade" }).click();
  await expect(page.getByRole("tab", { name: "GitHub pendências: 2", exact: true })).toBeVisible();
});
