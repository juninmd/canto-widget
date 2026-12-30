import { expect, test, type Page } from "@playwright/test";
import { mockTauri } from "./mock";
import { pr, watchErrors } from "./alertfixtures";

test.use({ viewport: { width: 1300, height: 760 } });

const job = (name: string, state: string, seconds = 40) => ({ name, state, seconds, url: "https://github.com/acme/atlas/actions/runs/1", stage: "", label: "" });
const NAMES = ["build (ubuntu-latest, node 22)", "build (windows-latest, node 22)", "build (macos-latest, node 22)", "typecheck", "unit", "integration", "storybook", "bundle size", "licenses", "docs", "CodeQL", "preview"];
const BODY = `## Resumo\n\n${"Um parágrafo de texto para ler com calma. ".repeat(12)}\n\n| ${"coluna larga demais para caber | ".repeat(9)}\n|${"---|".repeat(9)}\n| ${"valor | ".repeat(9)}\n\n\`\`\`\n${"linha_de_codigo_sem_espaco_".repeat(12)}\n\`\`\`\n\n${"url-sem-quebra-".repeat(30)}\n\n${"Mais texto.\n\n".repeat(20)}`;
const META = { title: "t", state: "open", draft: false, conflict: false, author: "a", author_avatar: "", created_at: "", body: BODY, labels: [], assignees: [], milestone: "", merge_methods: ["squash"], reactions: [] };
const DETAIL = { body: "", head_branch: `feat/${"um-nome-de-branch-comprido-".repeat(4)}`, base_branch: "main", changed_files: 23, reviewers: [], jobs: [job("lint", "failure"), job("lint", "failure"), ...NAMES.map((n) => job(n, "success"))] };

const file = { name: "src/retry.ts", status: "modified", additions: 12, deletions: 3, truncated: false, patch: `@@ -1,2 +1,2 @@\n-${"antes_".repeat(60)}\n+depois` };
const comment = { id: 1, author: "bruno-exemplo", bot: false, body: "Medi aqui: zero alocações.", created_at: "2026-10-09T15:00:00Z", url: "https://github.com/acme/atlas/pull/171", path: "", line: 0, hunk: "", reply: false, thread: "", resolved: false, resolvable: false, reactions: [] };
const commit = { sha: "4f1c9ab", title: "perf: reuse one buffer", author: "ana-exemplo", created_at: "2026-10-09T12:00:00Z", url: "https://github.com/acme/atlas/commit/4f1c9ab" };
const MORE = { github_pr_files: [file], github_pr_conversation: [comment], github_pr_commits: [commit], repo_avatars: {}, strip_focus: null, alert_resize: null };

async function ring(page: Page, display: object = {}, path = "/?alert", fixed: object = {}) {
  await page.addInitScript((v) => localStorage.setItem("canto.alerts.display", JSON.stringify(v)), display);
  await mockTauri(page, { fixed: { alert_payload: [pr("ci", 171)], "plugin:window|is_visible": true, github_pr_meta: META, github_pr_detail: DETAIL, ...MORE, ...fixed } });
  await page.goto(path);
}
const full = (page: Page) => page.locator("[data-pr-full]");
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

test("the chips take two lines at most", async ({ page }) => {
  const errors = watchErrors(page);
  await ring(page);
  await page.locator("[data-alert-id]").hover();
  await whole(page);
  const lines = async () => new Set(await chips(page).evaluateAll((els) => els.map((el) => (el as HTMLElement).offsetTop))).size;
  expect(await lines()).toBeLessThanOrEqual(2);
  const before = await chips(page).count();
  expect(before).toBeLessThan(NAMES.length + 1);

  expect(errors).toEqual([]);
});

for (const [name, display] of [["a row", {}], ["the edge", { style: "edge" }], ["the full card", { style: "card" }]] as const) {
  for (const size of [{ width: 1440, height: 900 }, { width: 800, height: 600 }]) {
    test(`enlarged from ${name}, a PR takes the ${size.width} px screen and shows everything`, async ({ page }) => {
      const errors = watchErrors(page);
      await page.setViewportSize(size);
      await ring(page, display);
      if (!("style" in display) || display.style !== "card") await page.locator("[data-alert-id]").first().hover();
      await page.getByRole("button", { name: "Ampliar para ler" }).click();
      const frame = page.locator("[data-alert-pane], [role=alertdialog]").first();
      await expect.poll(async () => (await frame.boundingBox())!.width).toBeGreaterThanOrEqual(Math.min(1360, size.width - 32) - 1);
      const box = (await frame.boundingBox())!;
      expect(box.height).toBeGreaterThanOrEqual(size.height - 49);
      expect(box.y).toBeGreaterThanOrEqual(0);
      await expect(page.locator("[data-alert-id]:visible")).toHaveCount(0);

      const body = page.locator("[data-pr-body]");
      const inside = async () => {
        const { scroll, client } = await body.evaluate((el) => ({ scroll: el.scrollWidth, client: el.clientWidth }));
        expect(scroll).toBeLessThanOrEqual(client);
        const open = (await page.getByRole("button", { name: "abrir PR", exact: true }).boundingBox())!;
        expect(open.y + open.height).toBeLessThanOrEqual(size.height);
      };
      await expect(body.locator("table")).toBeVisible();
      await inside();
      for (const [tab, text] of [["Conversa 1", "Medi aqui"], ["Commits 1", "perf: reuse one buffer"], ["Arquivos 23", "retry.ts"]]) {
        await full(page).getByRole("tab", { name: tab }).click();
        await expect(body.getByText(text!).first()).toBeVisible();
        await inside();
      }
      await expect(page.locator("[data-pr-side]").getByText("CodeQL")).toBeAttached();
      expect(errors).toEqual([]);
    });
  }
}

test("Esc leaves the field, then the enlarged size, and only then the details", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await ring(page);
  await page.locator("[data-alert-id]").hover();
  await page.getByRole("button", { name: "Ampliar para ler" }).click();
  await full(page).getByRole("tab", { name: "Conversa 1" }).click();
  const field = full(page).getByRole("textbox").first();
  await field.fill("rascunho");
  await page.keyboard.press("Escape");
  await expect(field).toHaveValue("rascunho");
  await page.keyboard.press("Escape");
  await expect(full(page)).toHaveCount(0);
  await expect(page.locator("[data-pr-alert]")).toBeVisible();
  await expect(page.getByRole("button", { name: "Ampliar para ler" })).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(page.locator("[data-pr-alert]")).toHaveCount(0);
});

test("in the pill, the enlarged PR leaves the list and grows past it", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  const pill = { enabled: true, alerts: true, edge: "top", mode: "one", items: ["clock"], density: "comfortable", icons: true, labels: false, opacity: 100, charts: true, align: "center", gap: 0, scale: 100, surface: "solid", dividers: true, refresh: 2, hover: true, hide_fullscreen: true, columns: 2 };
  await ring(page, { style: "pill" }, "/?strip", { alert_payload: [pr("ci", 171), pr("others", 172)], strip_config_get: pill, strip_snapshot: { cpu: 1, memory: 1, disk: 1, network: [0, 0], market: null, health: { down: 0, total: 0 }, history: null, weather: null, event: null, agenda: [], reviews: 0, battery: null, tasks: 0, next_task: null, notices: 0 } });
  await page.getByRole("button", { name: "Mini-dashboard do Canto" }).hover();
  await page.getByRole("button", { name: "Ampliar para ler" }).click();
  const pane = page.locator("[data-alert-pane]");
  await expect.poll(async () => (await pane.boundingBox())!.width).toBeGreaterThan(1300);
  const box = (await pane.boundingBox())!;
  expect(box.height).toBeGreaterThan(740);
  expect(box.y).toBeGreaterThanOrEqual(0);
  await expect(page.locator("[data-alert-id]")).toHaveCount(0);
  await expect(full(page).locator("table")).toBeVisible();
});

test("the picture of the author takes the side chosen in Settings", async ({ page }) => {
  const alert = { ...pr("ci", 171), author: { name: "", login: "ana-exemplo", avatar: "https://avatars.githubusercontent.com/u/1" } };
  const fixed = { alert_payload: [alert], repo_avatars: { "https://avatars.githubusercontent.com/u/1": "data:image/gif;base64,R0lGODlhAQABAAAAACwAAAAAAQABAAA=" } };
  for (const avatar of ["left", "right", "none"] as const) {
    await ring(page, { avatar }, "/?alert", fixed);
    const row = page.locator("[data-alert-id]");
    const title = row.getByText("CI falhou");
    await expect(title).toBeVisible();
    const face = row.locator("[data-author]");
    if (avatar === "none") {
      await expect(face).toHaveCount(0);
      continue;
    }
    await expect(face.locator("img")).toBeVisible();
    const [f, t] = [(await face.boundingBox())!.x, (await title.boundingBox())!.x];
    expect(avatar === "left" ? f < t : f > t).toBe(true);
  }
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
