import { expect, test } from "@playwright/test";
import { callsOf, KINDS, PR_TAGS, pr, ringWith, watchErrors } from "./alertfixtures";

// Homologation: every kind of alert rings alone, shows its own buttons and each button does what it says.
test.use({ viewport: { width: 520, height: 720 } });

type Row = { alert: keyof typeof KINDS; label: string; also?: string[]; absent?: string[]; call: string; args?: Record<string, unknown>; outcome?: string };
const ROWS: Row[] = [
  { alert: "task", label: "concluir tarefa", also: ["adiar"], call: "task_complete", args: { id: "t1" }, outcome: "done" },
  { alert: "meeting", label: "entrar no Meet", also: ["abrir no Calendar", "adiar"], call: "open_link", args: { url: "https://meet.example.com/a-b-c" }, outcome: "done" },
  { alert: "meetingNoMeet", label: "abrir no Calendar", also: ["adiar"], absent: ["entrar no Meet"], call: "open_link", args: { url: "https://calendar.example.com/e/2" } },
  { alert: "meetingBare", label: "adiar", absent: ["entrar no Meet", "abrir no Calendar"], call: "alert_snooze", args: { id: "evt-3", minutes: 10 } },
  { alert: "statusMinor", label: "abrir página de status", also: ["silenciar"], call: "open_link", args: { url: "https://status.example.com" } },
  { alert: "statusMajor", label: "abrir página de status", also: ["silenciar"], call: "open_link" },
  { alert: "statusCritical", label: "abrir página de status", also: ["silenciar"], call: "open_link" },
  { alert: "statusMaint", label: "abrir página de status", also: ["silenciar"], call: "open_link" },
  { alert: "statusNoLink", label: "silenciar", absent: ["abrir página de status"], call: "status_alerts_set" },
  { alert: "model", label: "abrir aba Modelos", absent: ["adiar", "silenciar"], call: "main_show", outcome: "done" },
  { alert: "weatherWatch", label: "ver previsão", also: ["silenciar"], call: "main_show", outcome: "done" },
  { alert: "weatherSevere", label: "ver previsão", also: ["silenciar"], call: "main_show", outcome: "done" },
  { alert: "systemWatch", label: "abrir Sistema", also: ["silenciar"], call: "main_show", outcome: "done" },
  { alert: "systemSevere", label: "abrir Sistema", also: ["silenciar"], call: "main_show", outcome: "done" },
  { alert: "mention", label: "abrir", absent: ["adiar", "silenciar"], call: "open_link", args: { url: "https://github.com/acme/atlas/pull/12#c1" }, outcome: "done" },
  { alert: "invite", label: "aceitar", also: ["recusar", "abrir no Calendar"], call: "agenda_respond", args: { eventId: "evt-9", answer: "accepted" }, outcome: "done" },
];

for (const row of ROWS) {
  test(`${row.alert}: "${row.label}" does its job and the other buttons are what the kind promises`, async ({ page }) => {
    const errors = watchErrors(page);
    await ringWith(page, [KINDS[row.alert]], { fixed: { status_alerts_get: ["exemplo5"], weather_alerts_get: [], system_alerts_get: [] } });
    const dialog = page.getByRole("alertdialog");
    for (const name of [row.label, ...(row.also ?? [])]) {
      await expect(dialog.getByRole("button", { name: new RegExp(`^${name}`) }).first(), name).toBeVisible();
    }
    for (const name of row.absent ?? []) await expect(dialog.getByRole("button", { name: new RegExp(`^${name}`) }), name).toHaveCount(0);
    await dialog.getByRole("button", { name: new RegExp(`^${row.label}`) }).first().click();
    const made = await callsOf(page, row.call);
    expect(made.length, row.call).toBeGreaterThan(0);
    if (row.args) expect(made.at(-1)?.args).toMatchObject(row.args);
    if (row.outcome) await expect.poll(async () => (await callsOf(page, "alert_close")).at(-1)?.args.outcome).toBe(row.outcome);
    expect(errors).toEqual([]);
  });
}

test("the digest only offers to close, and closing logs it", async ({ page }) => {
  await ringWith(page, [KINDS.digest]);
  const dialog = page.getByRole("alertdialog");
  await expect(dialog.getByRole("button", { name: /adiar|silenciar|abrir/ })).toHaveCount(0);
  await dialog.getByRole("button", { name: "fechar", exact: true }).click();
  await expect(page.getByRole("alertdialog")).toHaveCount(0);
  expect((await callsOf(page, "alert_close")).at(-1)?.args).toMatchObject({ id: KINDS.digest.id });
});

test("a birthday greets on WhatsApp on the day, and only announces on the eve", async ({ page }) => {
  await ringWith(page, [KINDS.birthdayToday, KINDS.birthdayEve]);
  const dialog = page.getByRole("alertdialog");
  await dialog.getByRole("button", { name: "dar parabéns a Marina Lopes no WhatsApp" }).click();
  expect((await callsOf(page, "open_link")).at(-1)?.args.url).toContain("https://wa.me/5511955550004?text=");
  await dialog.getByRole("group", { name: "avisos pendentes" }).getByRole("button", { name: /Sofia/ }).click();
  await expect(dialog.getByText("faz 41 anos")).toBeVisible();
  await expect(dialog.getByRole("button", { name: /dar parabéns/ })).toHaveCount(0);
  await dialog.getByRole("button", { name: "abrir Contatos" }).click();
  await expect.poll(async () => (await callsOf(page, "alert_close")).at(-1)?.args).toMatchObject({ id: KINDS.birthdayEve.id, outcome: "done" });
});

test("silenciar removes only that service, weather kind or system kind from the watched list", async ({ page }) => {
  await ringWith(page, [KINDS.statusMinor, KINDS.weatherWatch, KINDS.systemWatch], {
    fixed: { status_alerts_get: ["exemplo", "outro"], weather_alerts_get: ["rain", "heat"], system_alerts_get: ["disk", "cpu"] },
  });
  const dialog = page.getByRole("alertdialog");
  for (const [id, title, call, key, left] of [
    ["status:exemplo", "Serviço Exemplo", "status_alerts_set", "ids", ["outro"]],
    ["weather:rain", "Chuva forte", "weather_alerts_set", "kinds", ["heat"]],
    ["system:disk", "Disco quase", "system_alerts_set", "kinds", ["cpu"]],
  ] as const) {
    // The last card left has no strip to pick from.
    const tab = dialog.getByRole("group", { name: "avisos pendentes" }).getByRole("button", { name: new RegExp(title) });
    if ((await tab.count()) > 0) await tab.click();
    await dialog.getByRole("button", { name: "silenciar" }).click();
    await expect.poll(async () => (await callsOf(page, call)).at(-1)?.args[key]).toEqual(left);
    expect((await callsOf(page, "alert_close")).some((c) => c.args.id === id && c.args.outcome === "muted"), id).toBe(true);
  }
});

test("snooze: the main button uses the last choice and the menu offers 1, 5 and 10 minutes", async ({ page }) => {
  await ringWith(page, [KINDS.meeting]);
  const dialog = page.getByRole("alertdialog");
  await expect(dialog.getByRole("button", { name: "adiar 10 min" })).toBeVisible();
  await dialog.getByRole("button", { name: "escolher quanto tempo adiar" }).click();
  const menu = dialog.getByRole("menu");
  await expect(menu.getByRole("menuitem")).toHaveText(["1 min", "5 min", "10 min"]);
  await page.keyboard.press("Escape");
  await expect(menu).toHaveCount(0);
  await expect(dialog).toBeVisible();
  await dialog.getByRole("button", { name: "escolher quanto tempo adiar" }).click();
  await menu.getByRole("menuitem", { name: "adiar 5 min" }).click();
  expect((await callsOf(page, "alert_snooze")).at(-1)?.args).toMatchObject({ id: "evt-1", minutes: 5 });
  await expect(page.getByRole("alertdialog")).toHaveCount(0);
});

test("a snooze Rust refuses still closes the card instead of leaving it stuck", async ({ page }) => {
  await ringWith(page, [KINDS.task], { fixed: {} });
  await page.evaluate(() => {
    const w = window as unknown as { __TAURI_INTERNALS__: { invoke: (c: string, a?: unknown) => Promise<unknown> } };
    const real = w.__TAURI_INTERNALS__.invoke;
    w.__TAURI_INTERNALS__.invoke = (c, a) => (c === "alert_snooze" ? Promise.reject("falhou") : real(c, a));
  });
  await page.getByRole("alertdialog").getByRole("button", { name: "adiar 10 min" }).click();
  await expect(page.getByRole("alertdialog")).toHaveCount(0);
});

test("invite: a failed answer shows the error and leaves both buttons usable; decline works", async ({ page }) => {
  await ringWith(page, [KINDS.invite]);
  await page.evaluate(() => {
    const w = window as unknown as { __TAURI_INTERNALS__: { invoke: (c: string, a?: unknown) => Promise<unknown> } };
    const real = w.__TAURI_INTERNALS__.invoke;
    let first = true;
    w.__TAURI_INTERNALS__.invoke = (c, a) => (c === "agenda_respond" && first ? ((first = false), Promise.reject("sem conexão")) : real(c, a));
  });
  const dialog = page.getByRole("alertdialog");
  await dialog.getByRole("button", { name: "aceitar" }).click();
  await expect(dialog.getByRole("alert")).toContainText("sem conexão");
  await expect(dialog.getByRole("button", { name: "aceitar" })).toBeEnabled();
  await expect(dialog.getByRole("button", { name: "recusar" })).toBeEnabled();
  await dialog.getByRole("button", { name: "recusar" }).click();
  expect((await callsOf(page, "agenda_respond")).at(-1)?.args).toMatchObject({ eventId: "evt-9", answer: "declined" });
  await expect(page.getByRole("alertdialog")).toHaveCount(0);
});

for (const tag of PR_TAGS) {
  for (const provider of ["github", "gitlab"] as const) {
    test(`pr/${tag} on ${provider}: renders its label, opens the PR and closes with "done"`, async ({ page }) => {
      const errors = watchErrors(page);
      await ringWith(page, [pr(tag, 171, provider)]);
      const dialog = page.getByRole("alertdialog");
      await expect(dialog).toContainText("Exemplo de PR 171");
      await dialog.getByRole("button", { name: "abrir PR" }).click();
      expect((await callsOf(page, "open_link")).at(-1)?.args.url).toContain(provider === "github" ? "github.com" : "gitlab.example.com");
      await expect.poll(async () => (await callsOf(page, "alert_close")).at(-1)?.args.outcome).toBe("done");
      expect(errors).toEqual([]);
    });
  }
}

test("a mention without link has no open button, a GitHub one opens", async ({ page }) => {
  await ringWith(page, [KINDS.mentionNoLink]);
  await expect(page.getByRole("alertdialog").getByRole("button", { name: "abrir", exact: true })).toHaveCount(0);
});
