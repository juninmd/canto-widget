import { expect, test, type Page } from "@playwright/test";
import { mockTauri } from "./mock";
import { pr, watchErrors } from "./alertfixtures";

test.use({ viewport: { width: 1300, height: 760 } });

const job = (name: string, state: string, seconds = 40) => ({ name, state, seconds, url: "https://github.com/acme/atlas/actions/runs/1", stage: "", label: "" });
const NAMES = ["build (ubuntu-latest, node 22)", "build (windows-latest, node 22)", "build (macos-latest, node 22)", "typecheck", "unit", "integration", "storybook", "bundle size", "licenses", "docs", "CodeQL", "preview"];
const BODY = `## Resumo\n\n${"Um parágrafo de texto para ler com calma. ".repeat(12)}\n\n| ${"coluna larga demais para caber | ".repeat(9)}\n|${"---|".repeat(9)}\n| ${"valor | ".repeat(9)}\n\n\`\`\`\n${"linha_de_codigo_sem_espaco_".repeat(12)}\n\`\`\`\n\n${"url-sem-quebra-".repeat(30)}\n\n${"Mais texto.\n\n".repeat(20)}`;
const META = { title: "t", state: "open", draft: false, conflict: false, author: "a", author_avatar: "", created_at: "", body: BODY, labels: [], assignees: [], milestone: "", merge_methods: ["squash"], reactions: [] };
const DETAIL = { body: "", head_branch: `feat/${"um-nome-de-branch-comprido-".repeat(4)}`, base_branch: "main", changed_files: 23, reviewers: [], jobs: [job("lint", "failure"), job("lint", "failure"), ...NAMES.map((n) => job(n, "success"))] };

async function ring(page: Page, display: object = {}, path = "/?alert") {
  await page.addInitScript((v) => localStorage.setItem("canto.alerts.display", JSON.stringify(v)), display);
  await mockTauri(page, { fixed: { alert_payload: [pr("ci", 171)], "plugin:window|is_visible": true, github_pr_meta: META, github_pr_detail: DETAIL } });
  await page.goto(path);
}
const card = (page: Page) => page.locator("[data-pr-alert]");
const chips = (page: Page) => page.locator("[data-check]");

/** Nothing leaks sideways, the buttons stay on the screen and it is the description that scrolls. */
async function whole(page: Page) {
  const box = page.locator("[data-desc-box]");
  await expect(box.locator("table")).toBeVisible();
  const { scroll, client, tall, high } = await box.evaluate((el) => ({ scroll: el.scrollWidth, client: el.clientWidth, tall: el.scrollHeight, high: el.clientHeight }));
  expect(scroll).toBeLessThanOrEqual(client);
  expect(tall).toBeGreaterThan(high);
  const view = page.viewportSize()!;
  for (const name of ["abrir PR", "dispensar PR"]) {
    const button = (await page.getByRole("button", { name, exact: true }).boundingBox())!;
    expect(button.y + button.height, name).toBeLessThanOrEqual(view.height);
    expect(button.x + button.width, name).toBeLessThanOrEqual(view.width);
  }
}

test("the description reads wider on demand and the chips take two lines at most", async ({ page }) => {
  const errors = watchErrors(page);
  await ring(page);
  await page.locator("[data-alert-id]").hover();
  await whole(page);
  const narrow = (await card(page).boundingBox())!.width;
  const lines = async () => new Set(await chips(page).evaluateAll((els) => els.map((el) => (el as HTMLElement).offsetTop))).size;
  expect(await lines()).toBeLessThanOrEqual(2);
  const before = await chips(page).count();
  expect(before).toBeLessThan(NAMES.length + 1);

  const toggle = card(page).getByRole("button", { name: "Ampliar para ler" });
  await toggle.click();
  await expect.poll(async () => (await card(page).boundingBox())!.width).toBeGreaterThan(narrow + 180);
  await whole(page);
  expect(await lines()).toBeLessThanOrEqual(2);
  expect(await chips(page).count()).toBeGreaterThan(before);

  await page.locator("[data-checks] button[aria-expanded]").click();
  await expect(chips(page)).toHaveCount(NAMES.length + 1);
  expect(errors).toEqual([]);
});

for (const [name, display] of [["the full card", { style: "card" }], ["the icon on the edge", { style: "edge" }]] as const) {
  for (const size of [{ width: 520, height: 640 }, { width: 400, height: 520 }, { width: 1300, height: 760 }]) {
    test(`${name} keeps the PR whole at ${size.width}x${size.height}`, async ({ page }) => {
      await page.setViewportSize(size);
      await ring(page, display);
      if (display.style === "edge") await page.locator("[data-alert-id]").first().hover();
      await whole(page);
    });
  }
}
