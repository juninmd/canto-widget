import { expect, test, type Page } from "@playwright/test";
import { fullCard } from "./alertfixtures";
import { calls, goSettings, goTab, mockTauri } from "./mock";

// Docs screenshots are taken at 2x so the README shows crisp text; the assertions don't care.
test.use({ deviceScaleFactor: 2, viewport: { width: 520, height: 720 } });

/** Fictitious alerts only (public repository): an outage, a meeting about to start and a model launch. */
export function fakeAlerts(now = Date.now()) {
  const base = { end: "", all_day: false, location: "", meet: "", link: "" };
  return [
    {
      ...base,
      id: "model:aurora",
      title: "Aurora 4",
      start: "",
      organizer: "Lumen Labs",
      description: "Lumen Labs · #1 com 73,2 pontos",
      tag: "Novo no top 10 · #1",
    },
    {
      ...base,
      id: "evt-daily",
      title: "Daily do time",
      start: new Date(now + 3 * 60_000).toISOString(),
      end: new Date(now + 18 * 60_000).toISOString(),
      meet: "https://meet.example.com/aaa-bbbb-ccc",
      link: "https://calendar.example.com/e/daily",
      location: "Sala Azul",
      organizer: "Ana Exemplo",
      guests: 6,
      description: "Bloqueios da sprint",
    },
    {
      ...base,
      id: "status:exemplo",
      title: "Serviço Exemplo",
      start: new Date(now - 18 * 60_000).toISOString(),
      link: "https://status.example.com",
      description: "Elevated errors on the API",
      tag: "major",
    },
  ];
}

// The pop-up is its own window (`?alert`): it needs no unlocked vault and never shows the widget.
async function ring(page: Page) {
  await fullCard(page);
  await page.goto("/?alert");
  await expect(page.getByRole("alertdialog")).toBeVisible();
}

test("pending alerts show as mini cards, worst first, and a click details another kind", async ({ page }) => {
  await mockTauri(page, { fixed: { alert_payload: fakeAlerts() } });
  await ring(page);

  const dialog = page.getByRole("alertdialog");
  const cards = dialog.getByRole("group", { name: "avisos pendentes" }).locator("button[data-id]");
  await expect(cards).toHaveCount(3);
  await expect(cards.nth(0)).toContainText("Serviço Exemplo");
  await expect(cards.nth(1)).toContainText("Aurora 4");
  await expect(cards.nth(2)).toContainText("Daily do time");
  await expect(dialog.getByRole("button", { name: "abrir página de status" })).toBeVisible();

  await cards.nth(1).click();
  await expect(dialog.getByRole("button", { name: "abrir aba Modelos" })).toBeVisible();
  await expect(dialog.getByRole("button", { name: /adiar/ })).toHaveCount(0);
});

test("dismissing one alert leaves the others and tells Rust which one", async ({ page }) => {
  await mockTauri(page, { fixed: { alert_payload: fakeAlerts() } });
  await ring(page);

  const dialog = page.getByRole("alertdialog");
  await dialog.getByRole("button", { name: "fechar", exact: true }).click();
  await expect(dialog.getByRole("group", { name: "avisos pendentes" }).locator("button[data-id]")).toHaveCount(2);
  const close = (await calls(page)).find((c) => c.cmd === "alert_close");
  expect(close?.args).toEqual({ id: "status:exemplo" });
});

test("fechar todos fecha a fila inteira de uma vez", async ({ page }) => {
  await mockTauri(page, { fixed: { alert_payload: fakeAlerts() } });
  await ring(page);

  const dialog = page.getByRole("alertdialog");
  await expect(dialog.getByRole("group", { name: "avisos pendentes" }).locator("button[data-id]")).toHaveCount(3);
  // "fechar todos" fica sempre à vista ao lado das ações.
  await dialog.getByRole("button", { name: "fechar todos" }).click();
  await expect(page.getByRole("alertdialog")).toHaveCount(0);
  expect((await calls(page)).some((c) => c.cmd === "alert_close_all")).toBe(true);

  // The queue really is empty: ringing again must not bring the three closed ones back.
  await page.evaluate(() => (window as unknown as { __E2E_EMIT__: (event: string) => void }).__E2E_EMIT__("canto://alert"));
  await expect(page.getByRole("alertdialog")).toHaveCount(0);
});

test("a descrição do aviso é renderizada como markdown", async ({ page }) => {
  const mention = {
    id: "mention:github:acme/atlas#9",
    title: "Retry do lote estoura o timeout",
    start: "",
    end: "",
    all_day: false,
    location: "",
    meet: "",
    link: "https://github.com/acme/atlas/pull/9",
    organizer: "acme/atlas",
    tag: "github",
    description: "@marina: **achei** o problema\n\n- o backoff é fixo\n\n`lib/retry.rs`",
  };
  await mockTauri(page, { fixed: { alert_payload: [mention] } });
  await ring(page);

  const dialog = page.getByRole("alertdialog");
  await expect(dialog.locator("strong")).toHaveText("achei");
  await expect(dialog.locator("li")).toHaveCount(1);
  await expect(dialog.locator("code")).toHaveText("lib/retry.rs");
});

test("a mention names the person who wrote it, with their photo", async ({ page }) => {
  const mention = {
    id: "mention:gitlab:42",
    title: "Falha no deploy de produção",
    start: "",
    end: "",
    all_day: false,
    location: "",
    meet: "",
    link: "https://git.example.com/acme/atlas/-/issues/9",
    organizer: "acme/atlas",
    description: "@marina: @voce consegue olhar o retry do lote?",
    tag: "gitlab",
    sender: { name: "Marina Souza", login: "marina", avatar: "data:image/png;base64,iVBORw0KGgo=" },
  };
  await mockTauri(page, { fixed: { alert_payload: [mention] } });
  await ring(page);

  const who = page.getByRole("alertdialog").locator("[data-sender]");
  await expect(who).toContainText("Marina Souza");
  await expect(who).toContainText("@marina");
  await expect(who.locator("img")).toHaveAttribute("src", /^data:image\/png/);
});

test("a GitHub mention previews the text that mentions you", async ({ page }) => {
  const mention = {
    id: "mention:github:acme/atlas#128",
    title: "Retry do lote estoura o timeout",
    start: "",
    end: "",
    all_day: false,
    location: "",
    meet: "",
    link: "https://github.com/acme/atlas/pull/128",
    organizer: "acme/atlas#128",
    description:
      "@marina: …conversei com o time e o retry está em 3 tentativas. @voce consegue olhar o backoff antes da release?",
    tag: "github",
    sender: { name: "Marina Souza", login: "marina", avatar: "" },
  };
  await mockTauri(page, { fixed: { alert_payload: [mention] } });
  await ring(page);

  const alert = page.getByRole("alertdialog");
  await expect(alert).toContainText("@voce consegue olhar o backoff antes da release?");
  await expect(alert.locator("[data-sender]")).toContainText("Marina Souza");
  if (process.env.SHOT) await page.screenshot({ path: process.env.SHOT });
});

test("an approved PR names who approved it, with their photo, and a conflict ranks above it", async ({ page }) => {
  const base = { start: "", end: "", all_day: false, location: "", meet: "", link: "" };
  const approved = {
    ...base,
    id: "pr:approved:acme/atlas#128",
    title: "Corrige o parser de CSV com aspas",
    organizer: "acme/atlas#128",
    link: "https://github.com/acme/atlas/pull/128",
    description: "Marina Souza aprovou este PR.\nBoa, o teste de aspas cobre o caso do lote.",
    tag: "approved",
    sender: { name: "Marina Souza", login: "marina", avatar: "" },
  };
  const conflict = {
    ...base,
    id: "pr:conflict:acme/atlas#131",
    title: "Cache de relatórios por período",
    organizer: "acme/atlas#131",
    link: "https://github.com/acme/atlas/pull/131",
    description: "Conflito com a branch base; atualize este PR para poder fazer merge.",
    tag: "conflict",
  };
  await mockTauri(page, { fixed: { alert_payload: [approved, conflict] } });
  await ring(page);

  const alert = page.getByRole("alertdialog");
  await expect(alert.getByRole("heading", { level: 1 })).toHaveText("Cache de relatórios por período");
  await alert.getByRole("button", { name: /atlas#128/ }).click();
  await expect(alert.locator("[data-sender]")).toContainText("Marina Souza");
  await expect(alert).toContainText("Boa, o teste de aspas cobre o caso do lote.");
  if (process.env.SHOT) await page.screenshot({ path: process.env.SHOT });
});

test("an assigned PR says why, where and when in one line, and who opened it", async ({ page }) => {
  const assigned = {
    id: "pr:assigned:acme/detect-wifi#252",
    title: "build(deps): bump firebase-bom from 35.0.0 to 35.0.2",
    start: new Date(Date.now() - 3 * 60_000).toISOString(),
    end: "",
    all_day: false,
    location: "",
    meet: "",
    link: "https://github.com/acme/detect-wifi/pull/252",
    organizer: "acme/detect-wifi#252",
    description: "",
    tag: "assigned",
    sender: { name: "", login: "dependabot[bot]", avatar: "" },
  };
  await mockTauri(page, { fixed: { alert_payload: [assigned] } });
  await ring(page);

  const alert = page.getByRole("alertdialog");
  await expect(alert.locator("[data-ref]")).toHaveText("detect-wifi #252");
  await expect(alert.locator("[data-reason]")).toHaveText("atribuído a você");
  await expect(alert.locator("[data-sender]")).toContainText("dependabot[bot]");
  await expect(alert.getByText("detalhes")).toHaveCount(0);
  if (process.env.SHOT) await page.screenshot({ path: process.env.SHOT });
});

test("a pull request opened by someone else names the author and opens from the pop-up", async ({ page }) => {
  const thirdParty = {
    id: "pr:others:ana/awesome-tools#29",
    title: "Adiciona agent-qa às ferramentas",
    start: new Date(Date.now() - 6 * 60_000).toISOString(),
    end: "",
    all_day: false,
    location: "",
    meet: "",
    link: "https://github.com/ana/awesome-tools/pull/29",
    organizer: "ana/awesome-tools#29",
    description: "@pranshu abriu este PR em ana/awesome-tools.",
    tag: "others",
    sender: { name: "Pranshu Chittora", login: "pranshu", avatar: "" },
  };
  await mockTauri(page, { fixed: { alert_payload: [thirdParty] } });
  await ring(page);

  const alert = page.getByRole("alertdialog");
  await expect(alert.locator("[data-reason]")).toHaveText("de terceiro");
  await expect(alert.locator("[data-profile]")).toHaveAttribute("title", "@pranshu");
  await expect(alert.getByRole("button", { name: "abrir PR" })).toBeVisible();
  if (process.env.SHOT) await alert.screenshot({ path: process.env.SHOT, animations: "disabled" });
  await alert.getByRole("button", { name: "abrir PR" }).click();
  expect((await calls(page)).find((c) => c.cmd === "open_link")?.args).toEqual({ url: thirdParty.link });
});

test("the morning summary lists what is waiting and only offers to close", async ({ page }) => {
  const digest = {
    id: "digest:morning:2026-10-12",
    title: "Resumo do dia",
    start: "",
    end: "",
    all_day: false,
    location: "",
    meet: "",
    link: "",
    description: "3 reuniões, a primeira às 10:30\n2 tarefas abertas\n2 revisões pedidas\n4 menções não lidas",
    tag: "digest",
  };
  await mockTauri(page, { fixed: { alert_payload: [digest] } });
  await ring(page);

  const alert = page.getByRole("alertdialog");
  await expect(alert).toContainText("3 reuniões, a primeira às 10:30");
  await expect(alert).toContainText("4 menções não lidas");
  await expect(alert.getByRole("button", { name: "fechar" })).toBeVisible();
  await expect(alert.getByRole("button", { name: /adiar/ })).toHaveCount(0);
  if (process.env.SHOT) await page.screenshot({ path: process.env.SHOT });
});

/** Fictitious PR timeline for the docs screenshots: one PR with several events, another one, a mention and a meeting. */
export function fakePrAlerts(now = Date.now()) {
  const base = { end: "", all_day: false, location: "", meet: "" };
  const pr = (tag: string, n: number, title: string, ago: number, extra: object = {}) => ({
    ...base,
    id: `pr:${tag}:acme/atlas#${n}`,
    title,
    start: new Date(now - ago * 60_000).toISOString(),
    link: `https://github.com/acme/atlas/pull/${n}`,
    organizer: `acme/atlas#${n}`,
    tag,
    ...extra,
  });
  return [
    pr("ci", 171, "feat(alerts): agrupar notificações por PR", 9, { description: "2 de 5 checks falharam: test (windows), lint." }),
    pr("changes", 171, "feat(alerts): agrupar notificações por PR", 6, { sender: { name: "Rafael Lima", login: "rafaellima", avatar: "" }, description: "Falta ajustar 2 arquivos." }),
    pr("assigned", 133, "feat(gmail): ações rápidas", 40, { sender: { name: "Mariana Rocha", login: "mrocha", avatar: "" } }),
    { ...base, id: "e-retro", title: "Retrospectiva da sprint", start: new Date(now + 4 * 60_000).toISOString(), link: "https://calendar.example.com/e/retro", meet: "https://meet.example.com/x", organizer: "Ana Exemplo", guests: 4 },
  ];
}

const prInfo = {
  github_pr_meta: { title: "t", state: "open", draft: false, conflict: false, author: "a", author_avatar: "", created_at: "", body: "## Contexto\n\nHoje o mesmo PR gera **vários alertas** seguidos (CI, revisão, merge) e a fila cresce sem controle.\n\n- [x] agrupa por `repo#número`\n- [ ] limita a pilha", labels: [], assignees: [], milestone: "", merge_methods: ["squash", "merge"], reactions: [] },
  github_pr_detail: { body: "", head_branch: "feat/group-alerts", base_branch: "main", changed_files: 23, reviewers: [], jobs: [{ name: "test (windows)", state: "failure", url: "", stage: "", seconds: 134, label: "" }, { name: "lint", state: "failure", url: "", stage: "", seconds: 38, label: "" }, { name: "build", state: "success", url: "", stage: "", seconds: 62, label: "" }] },
};

test("one card per PR: the events of the same PR form a timeline under the origin's tab group", async ({ page }) => {
  await mockTauri(page, { fixed: { alert_payload: fakePrAlerts(), ...prInfo } });
  await ring(page);
  const dialog = page.getByRole("alertdialog");
  await expect(dialog.locator("button[data-id]")).toHaveCount(3);
  await expect(dialog.locator("[data-timeline] li")).toHaveCount(2);
  await expect(dialog.locator("[data-group]")).toHaveCount(2);
  await expect(dialog.locator("[data-desc-box] strong")).toHaveText("vários alertas");
  await expect(dialog.locator('[data-check="failure"]')).toHaveCount(2);
  await expect(dialog.getByText("2 de 3 falharam")).toHaveCount(0);
  if (process.env.SHOT) await page.screenshot({ path: process.env.SHOT });
});

test("quick actions float over the card and confirm before a merge", async ({ page }) => {
  await mockTauri(page, { fixed: { alert_payload: fakePrAlerts().slice(2, 3).map((e) => ({ ...e, tag: "ready" })), ...prInfo } });
  await ring(page);
  const dialog = page.getByRole("alertdialog");
  await dialog.getByRole("button", { name: "ações rápidas" }).click();
  await expect(dialog.locator("[data-quick-actions]")).toBeVisible();
  await dialog.getByRole("button", { name: "mergear" }).click();
  await expect(dialog.getByRole("button", { name: "confirmar: mergear" })).toBeVisible();
  if (process.env.SHOT_QA) await page.screenshot({ path: process.env.SHOT_QA });
});

test("quick actions stay inside the window in the vertical layout", async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("canto.alerts.display", JSON.stringify({ style: "card", mode: "card", layout: "v", autoClose: false, seconds: 15 })));
  await mockTauri(page, { fixed: { alert_payload: fakePrAlerts().slice(2, 3).map((e) => ({ ...e, tag: "ready" })), ...prInfo } });
  await ring(page);
  const dialog = page.getByRole("alertdialog");
  await dialog.getByRole("button", { name: "ações rápidas" }).click();
  const panel = dialog.locator("[data-quick-actions]");
  await expect(panel).toBeVisible();
  if (process.env.SHOT_VQA) await page.screenshot({ path: process.env.SHOT_VQA });
  const box = (await panel.boundingBox())!;
  const view = page.viewportSize()!;
  expect(box.x).toBeGreaterThanOrEqual(0);
  expect(box.y).toBeGreaterThanOrEqual(0);
  expect(box.x + box.width).toBeLessThanOrEqual(view.width);
  expect(box.y + box.height).toBeLessThanOrEqual(view.height);
});

test("the capped stack, chosen in the settings storage, keeps three cards and a tray", async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("canto.alerts.display", JSON.stringify({ style: "card", mode: "stack", layout: "h", autoClose: true, seconds: 30 })));
  await mockTauri(page, { fixed: { alert_payload: fakePrAlerts(), ...prInfo } });
  await ring(page);
  const dialog = page.getByRole("alertdialog");
  await expect(dialog.locator("[data-mini]")).toHaveCount(3);
  if (process.env.SHOT_STACK) await page.screenshot({ path: process.env.SHOT_STACK });
});

test("the vertical layout puts the tabs in a column", async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("canto.alerts.display", JSON.stringify({ style: "card", mode: "card", layout: "v", autoClose: false, seconds: 15 })));
  await mockTauri(page, { fixed: { alert_payload: fakePrAlerts(), ...prInfo } });
  await ring(page);
  await expect(page.getByRole("alertdialog").locator('[data-alert-strip][data-vertical]')).toBeVisible();
  if (process.env.SHOT_V) await page.screenshot({ path: process.env.SHOT_V });
});

test("Settings choose how piled-up alerts look and the choice reaches the pop-up", async ({ page }) => {
  await mockTauri(page, { hiddenTabs: [], knownTabs: ["tasks", "notes", "settings"] });
  await page.setViewportSize({ width: 440, height: 900 });
  await page.goto("/");
  await goTab(page, "Ajustes");
  await goSettings(page, "Avisos", "Pop-up");
  const section = page.locator('[data-settings-section="alertDisplay"]');
  await section.scrollIntoViewIfNeeded();
  await expect(section.getByRole("radio", { name: /^Linha/ })).toHaveAttribute("aria-checked", "true");
  await expect(section.getByRole("radio", { name: "Só reunião" })).toHaveAttribute("aria-checked", "true");
  await section.getByRole("radio", { name: /^Cartão completo/ }).click();
  await expect(section.getByRole("radio", { name: /Um cartão por PR/ })).toHaveAttribute("aria-checked", "true");
  await section.getByRole("radio", { name: /Pilha com limite/ }).click();
  await section.getByRole("radio", { name: "Vertical" }).click();
  await section.getByLabel("Fechar avisos sozinhos").check();
  await section.getByRole("radio", { name: "30s" }).click();
  const saved = await page.evaluate(() => JSON.parse(localStorage.getItem("canto.alerts.display") ?? "{}"));
  expect(saved).toEqual({ style: "card", arrive: "meeting", mode: "stack", layout: "v", autoClose: true, seconds: 30, avatar: "left" });
  if (process.env.SHOT_SET) await section.screenshot({ path: process.env.SHOT_SET });
});

test("a mermaid flowchart in the PR description is drawn, with the expanded description scrolling", async ({ page }) => {
  const body = "## Fluxo\n\n```mermaid\nflowchart LR\n  A[Evento] --> B{Mesmo PR?}\n  B -->|sim| C[Linha do tempo]\n  B -->|não| D[Novo cartão]\n```\n\n" + "linha\n\n".repeat(30);
  await mockTauri(page, { fixed: { alert_payload: fakePrAlerts().slice(0, 1), ...prInfo, github_pr_meta: { ...prInfo.github_pr_meta, body } } });
  await ring(page);
  const dialog = page.getByRole("alertdialog");
  await dialog.getByRole("button", { name: "Ampliar para ler" }).click();
  await expect(dialog.locator('[data-pr-body] svg[role="img"] text', { hasText: "Mesmo PR?" })).toBeVisible();
  const box = dialog.locator("[data-pr-body]");
  expect(await box.evaluate((el) => el.scrollHeight > el.clientHeight)).toBe(true);
});
