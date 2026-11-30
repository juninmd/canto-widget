import { expect, test } from "@playwright/test";
import { callsOf, KINDS, pr, ringWith, watchErrors } from "./alertfixtures";

// Homologation of the pop-up's layouts: one card per PR or the capped stack, horizontal or vertical, and every way out.
test.use({ viewport: { width: 520, height: 720 } });

const QUEUE = () => [pr("ci", 171), pr("changes", 171), pr("assigned", 133, "gitlab"), KINDS.meeting, KINDS.statusMajor, KINDS.task, KINDS.invite, KINDS.model];
const PRS = { github_pr_meta: { title: "t", state: "open", draft: false, conflict: false, author: "a", author_avatar: "", created_at: "", body: "", merge_methods: ["squash"] }, github_pr_detail: { body: "", head_branch: "f", base_branch: "main", changed_files: 1, reviewers: [], jobs: [] } };
const DISPLAYS = [
  { mode: "card", layout: "h" },
  { mode: "card", layout: "v" },
  { mode: "stack", layout: "h" },
  { mode: "stack", layout: "v" },
] as const;

for (const display of DISPLAYS) {
  test(`${display.mode}/${display.layout}: the whole queue renders without errors and "fechar todos" empties it`, async ({ page }) => {
    const errors = watchErrors(page);
    await ringWith(page, QUEUE(), { display, fixed: PRS });
    const dialog = page.getByRole("alertdialog");
    if (display.mode === "card") {
      await expect(dialog.locator("button[data-id]")).toHaveCount(7);
      await expect(dialog.getByText("1 de 7")).toBeVisible();
    } else {
      await expect(dialog.locator("[data-mini]")).toHaveCount(3);
      await expect(dialog.getByText(/\+\d+ na fila/)).toBeVisible();
    }
    await dialog.getByRole("button", { name: /fechar todos/ }).click();
    await expect(page.getByRole("alertdialog")).toHaveCount(0);
    expect((await callsOf(page, "alert_close_all")).length).toBe(1);
    expect(errors).toEqual([]);
  });
}

test("card: strip click, arrows, prev/next and group chips move through every alert", async ({ page }) => {
  await ringWith(page, QUEUE(), { fixed: PRS });
  const dialog = page.getByRole("alertdialog");
  const strip = dialog.getByRole("group", { name: "avisos pendentes" });
  const position = dialog.getByText(/^\d+ de 7$/);
  await expect(position).toHaveText("1 de 7");

  await dialog.getByRole("button", { name: "próximo aviso" }).click();
  await expect(position).toHaveText("2 de 7");
  await dialog.getByRole("button", { name: "aviso anterior" }).click();
  await expect(position).toHaveText("1 de 7");
  await dialog.getByRole("button", { name: "aviso anterior" }).click();
  await expect(position).toHaveText("7 de 7");

  await strip.getByRole("button", { name: /Daily do time/ }).click();
  await expect(dialog).toHaveAttribute("aria-label", /reunião começando: Daily do time/);
  await strip.getByRole("button", { name: /Daily do time/ }).press("ArrowRight");
  await expect(position).not.toHaveText("1 de 7");

  // Folding a group hides its tabs; the chip stays and unfolds them again.
  const chip = strip.locator('button[title^="Recolher GitHub"]');
  const tabs = strip.locator("button[data-id]");
  const before = await tabs.count();
  await chip.click();
  expect(await tabs.count()).toBeLessThan(before);
  await strip.locator('button[title^="Mostrar GitHub"]').click();
  expect(await tabs.count()).toBe(before);
});

test("card: every way out closes only the card on screen and tells Rust its outcome", async ({ page }) => {
  await ringWith(page, [KINDS.statusMinor, KINDS.model, KINDS.digest]);
  const dialog = page.getByRole("alertdialog");
  const tabs = dialog.getByRole("group", { name: "avisos pendentes" }).locator("button[data-id]");
  await expect(tabs).toHaveCount(3);
  // The ✕ in the corner and the "fechar" button are two different controls that must agree.
  await dialog.getByRole("button", { name: "fechar", exact: true }).first().click();
  await expect(tabs).toHaveCount(2);
  await page.keyboard.press("Escape");
  await expect(page.getByRole("alertdialog").locator("button[data-id]")).toHaveCount(0);
  const closes = await callsOf(page, "alert_close");
  expect(closes).toHaveLength(2);
  expect(new Set(closes.map((c) => c.args.id)).size).toBe(2);
});

test("card: 'dispensar PR' drops the whole timeline of that PR and keeps the others", async ({ page }) => {
  await ringWith(page, [pr("ci", 171), pr("changes", 171), pr("assigned", 133)], { fixed: PRS });
  const dialog = page.getByRole("alertdialog");
  await dialog.getByRole("button", { name: "dispensar PR" }).click();
  expect((await callsOf(page, "alert_close")).map((c) => c.args.id).sort()).toEqual(["pr:changes:acme/atlas#171", "pr:ci:acme/atlas#171"]);
  await expect(dialog.locator("button[data-id]")).toHaveCount(0);
  await expect(dialog.getByRole("button", { name: "abrir PR" })).toBeVisible();
});

test("stack: a mini card opens its details, its own primary button works and the ✕ closes just it", async ({ page }) => {
  const errors = watchErrors(page);
  await ringWith(page, [KINDS.meeting, KINDS.invite, pr("review", 5)], { display: { mode: "stack", layout: "h" }, fixed: PRS });
  const dialog = page.getByRole("alertdialog");
  const minis = dialog.locator("[data-mini]");
  await expect(minis).toHaveCount(3);
  await minis.filter({ hasText: "Daily do time" }).getByRole("button", { name: "entrar no Meet" }).click();
  expect((await callsOf(page, "open_link")).at(-1)?.args.url).toBe("https://meet.example.com/a-b-c");
  await expect(minis).toHaveCount(2);

  await minis.filter({ hasText: "Planejamento" }).getByRole("button", { name: "aceitar" }).click();
  expect((await callsOf(page, "agenda_respond")).at(-1)?.args).toMatchObject({ eventId: "evt-9", answer: "accepted" });
  await expect(minis).toHaveCount(1);

  await minis.first().getByRole("button", { expanded: false }).first().click();
  await expect(dialog.locator("[data-stack-detail]")).toBeVisible();
  await minis.first().getByRole("button", { name: "fechar" }).click();
  await expect(minis).toHaveCount(0);
  expect(errors).toEqual([]);
});

test("stack: an invite answer that fails does not close the mini card silently", async ({ page }) => {
  await ringWith(page, [KINDS.invite], { display: { mode: "stack", layout: "h" } });
  await page.evaluate(() => {
    const w = window as unknown as { __TAURI_INTERNALS__: { invoke: (c: string, a?: unknown) => Promise<unknown> } };
    const real = w.__TAURI_INTERNALS__.invoke;
    w.__TAURI_INTERNALS__.invoke = (c, a) => (c === "agenda_respond" ? Promise.reject("sem conexão") : real(c, a));
  });
  const dialog = page.getByRole("alertdialog");
  await dialog.getByRole("button", { name: "aceitar" }).click();
  await expect(dialog.locator("[data-mini]")).toHaveCount(1);
  await expect(dialog.getByRole("alert")).toContainText("sem conexão");
});

test("stack: past the cap the rest waits in the queue and news go to the tray", async ({ page }) => {
  await ringWith(page, [pr("ci", 1), pr("conflict", 2), pr("ci", 3), pr("ci", 4), pr("merged", 5), pr("updates", 6)], { display: { mode: "stack", layout: "v" }, fixed: PRS });
  const dialog = page.getByRole("alertdialog");
  await expect(dialog.locator("[data-mini]")).toHaveCount(3);
  await expect(dialog.getByText("+1 na fila")).toBeVisible();
  const tray = dialog.getByRole("button", { name: /na bandeja/ });
  await tray.click();
  await expect(dialog.locator("[data-tray]")).toBeVisible();
  await tray.click();
  await expect(dialog.locator("[data-tray]")).toHaveCount(0);
});

test("auto close: the card leaves after its countdown, and hovering the pop-up pauses it", async ({ page }) => {
  await page.clock.install();
  await ringWith(page, [KINDS.model], { display: { mode: "card", layout: "h", autoClose: true, seconds: 15 } });
  const dialog = page.getByRole("alertdialog");
  await dialog.hover();
  await page.clock.runFor(60_000);
  await expect(dialog).toBeVisible();
  await page.mouse.move(2, 2);
  await page.clock.runFor(16_000);
  await expect(page.getByRole("alertdialog")).toHaveCount(0);
  expect((await callsOf(page, "alert_close")).at(-1)?.args.id).toBe("model:aurora");
});
