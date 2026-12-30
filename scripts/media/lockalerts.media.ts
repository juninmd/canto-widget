import { test, type Browser, type Page } from "@playwright/test";
import type { AgendaItem } from "../../src/lib/api";
import { ALERTS_AT, MEETING } from "./data-alerts";
import { FULL_CARD, openScene, settle } from "./stage";

const SHOT = process.env.CANTO_SHOT ?? "after";

/** What Rust's `meeting_alert::slim` keeps while the vault is locked: time, title, place and Join. */
const SLIM: AgendaItem = {
  id: MEETING.id,
  title: MEETING.title,
  start: MEETING.start,
  end: MEETING.end,
  all_day: MEETING.all_day,
  location: MEETING.location,
  meet: MEETING.meet,
  link: MEETING.link,
};

const locked = (browser: Browser, alerts: AgendaItem[]) =>
  openScene(browser, {
    path: "/?alert",
    now: ALERTS_AT,
    width: 420,
    height: 640,
    unlocked: false,
    allowEmpty: true,
    storage: FULL_CARD,
    fixed: {
      alert_payload: alerts,
      vault_status: { exists: true, unlocked: false },
      "plugin:window|is_visible": true,
    },
  });

async function fit(page: Page) {
  const box = await page.getByRole("alertdialog").boundingBox();
  if (box) {
    await page.setViewportSize({ width: 420, height: Math.ceil(box.height) });
    await settle(page, 300);
  }
}

async function shoot(page: Page, name: string) {
  await page.addStyleTag({ content: "html,body{background:#0b1220!important}" });
  await page.screenshot({
    path: `docs/evidence/lock-alerts/${name}.png`,
    animations: "disabled",
  });
}

test("trancar o cofre não deixa aviso privado na tela", async ({ browser }) => {
  const page = await locked(browser, [MEETING]);
  await settle(page, 900);
  if (SHOT === "before") await fit(page);
  await settle(page, 300);
  await shoot(page, SHOT);
  await page.context().close();
  if (SHOT !== "after") return;

  // A new meeting that rings while locked still arrives, but only with the slim card.
  const slim = await locked(browser, [SLIM]);
  await settle(slim, 900);
  await fit(slim);
  await settle(slim, 300);
  await shoot(slim, "after-slim");
  await slim.context().close();
});
