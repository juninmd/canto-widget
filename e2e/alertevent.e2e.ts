import { expect, test, type Page } from "@playwright/test";
import { callsOf, KINDS, watchErrors } from "./alertfixtures";
import { mockTauri } from "./mock";

test.use({ viewport: { width: 1300, height: 760 } });

const soon = (n: number) => new Date(Date.now() + n * 60_000).toISOString();
const guest = (i: number) => ({ name: `Convidada ${i}`, email: `p${i}@example.com`, response: i < 100 ? "accepted" : i < 130 ? "needsAction" : "declined", organizer: i === 0, optional: false, me: false });
const HTML = `<b>Pauta</b><ul>${"<li>Um assunto para tratar com calma</li>".repeat(30)}</ul>${"palavra_sem_espaco_".repeat(20)} <table><tr>${"<td>coluna larga</td>".repeat(12)}</tr></table>`;
const TOWN_HALL = { ...KINDS.meeting, title: "Apresentação mensal da empresa inteira, com perguntas no fim", location: `Auditório ${"comprido ".repeat(12)}`, end: soon(60), guests: 340, organizer: "Convidada 0", attendees: Array.from({ length: 300 }, (_, i) => guest(i)), description: "Pauta", description_html: HTML };

async function ring(page: Page, event: object, display: object = {}, fixed: Record<string, unknown> = {}) {
  await page.addInitScript((v) => localStorage.setItem("canto.alerts.display", JSON.stringify(v)), display);
  await mockTauri(page, { fixed: { alert_payload: [event], "plugin:window|is_visible": true, notes_search: { total: 0, items: [] }, guest_photos: { photos: {}, needs_consent: false }, ...fixed } });
  await page.goto("/?alert");
}
const card = (page: Page) => page.locator("[data-event-alert]");

/** Every one of the buttons is on the screen, and the card has nothing hidden to the side. */
async function whole(page: Page, names: string[]) {
  await expect(card(page)).toBeVisible();
  const view = page.viewportSize()!;
  for (const name of names) {
    const box = (await page.getByRole("button", { name, exact: true }).first().boundingBox())!;
    expect(box.y + box.height, name).toBeLessThanOrEqual(view.height);
    expect(box.x + box.width, name).toBeLessThanOrEqual(view.width);
  }
  const [says, does] = [(await card(page).boundingBox())!, (await page.locator("[data-actions]").boundingBox())!];
  expect(says.y + says.height, "the buttons cover nothing").toBeLessThanOrEqual(does.y);
  for (const part of ["[data-event-alert]", "[data-desc-box]", "[data-guests]", "[data-actions]"])
    for (const { scroll, client } of await page.locator(part).evaluateAll((els) => els.map((el) => ({ scroll: el.scrollWidth, client: el.clientWidth })))) expect(scroll, part).toBeLessThanOrEqual(client);
}

for (const [name, display] of [["the line", {}], ["the full card", { style: "card" }], ["the icon on the edge", { style: "edge" }]] as const) {
  for (const size of [{ width: 520, height: 640 }, { width: 400, height: 520 }, { width: 1300, height: 760 }]) {
    test(`${name} keeps a meeting of 300 whole at ${size.width}x${size.height}, closed and open`, async ({ page }) => {
      const errors = watchErrors(page);
      await page.setViewportSize(size);
      await ring(page, TOWN_HALL, display);
      const buttons = ["entrar no Meet", "criar nota da reunião", "abrir no Calendar"];
      await whole(page, buttons);
      const lines = await page.locator("[data-guests] [role=listitem]").evaluateAll((els) => new Set(els.map((el) => (el as HTMLElement).offsetTop)).size);
      expect(lines).toBeLessThanOrEqual(3);
      const box = page.locator("[data-desc-box]");
      expect(await box.evaluate((el) => el.scrollHeight > el.clientHeight)).toBe(true);

      await page.getByRole("button", { name: /mostrar mais \d+ convidados/ }).click();
      await expect(page.locator("[data-guests] [role=listitem]")).toHaveCount(299);
      await whole(page, buttons);
      await page.getByRole("button", { name: /recusou/ }).click();
      await page.getByText("Convidada 299").scrollIntoViewIfNeeded();
      await expect(page.getByText("Convidada 299")).toBeInViewport();
      expect(errors).toEqual([]);
    });
  }
}

test("a stack of alerts opens the same meeting without covering its guests", async ({ page }) => {
  await page.setViewportSize({ width: 520, height: 640 });
  await ring(page, TOWN_HALL, { style: "card", mode: "stack" });
  if (!(await card(page).isVisible())) await page.getByRole("button", { name: /Apresentação mensal/ }).first().click();
  await whole(page, ["entrar no Meet", "criar nota da reunião"]);
  await page.getByRole("button", { name: /mostrar mais \d+ convidados/ }).click();
  await whole(page, ["entrar no Meet", "criar nota da reunião"]);
});

for (const style of ["line", "card"]) {
  test(`the snooze times are all in sight on the shortest card (${style})`, async ({ page }) => {
    await ring(page, { ...KINDS.meetingBare, start: soon(2), end: soon(32) }, { style });
    await page.getByRole("button", { name: "escolher quanto tempo adiar" }).click();
    const items = page.getByRole("menuitem");
    await expect(items).toHaveCount(3);
    for (const item of await items.all()) await expect(item).toBeInViewport({ ratio: 1 });
  });
}

test("an invite shows the clash and takes maybe as an answer", async ({ page }) => {
  await ring(page, KINDS.invite, {}, { agenda_today: [{ ...KINDS.meeting, title: "Dentista", start: soon(130), end: soon(200), response: "accepted" }] });
  await page.locator("[data-alert-id]").first().hover();
  await expect(page.getByText(/Você já tem Dentista/)).toBeVisible();
  await whole(page, ["aceitar", "talvez", "recusar"]);
  await page.getByRole("button", { name: "talvez" }).click();
  expect((await callsOf(page, "agenda_respond"))[0]?.args).toEqual({ eventId: "evt-9", answer: "tentative" });
});
