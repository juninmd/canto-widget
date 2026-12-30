import { expect, test, type Page } from "@playwright/test";
import { fullScene, openTab } from "./scene";
import { settle } from "./stage";

const SHOT = process.env.CANTO_SHOT ?? "after";
const DIR = "docs/evidence/google-reconnect";
const EXPIRED = 'token endpoint respondeu 400: {"error":"invalid_grant"}';

/** Makes one Rust command reject like the token endpoint when the refresh token was revoked. */
async function failCommand(page: Page, cmd: string, message = EXPIRED) {
  await page.addInitScript(
    ([name, text]) => {
      const w = window as unknown as { __TAURI_INTERNALS__: { invoke: (c: string, a?: unknown) => Promise<unknown> } };
      const base = w.__TAURI_INTERNALS__.invoke;
      w.__TAURI_INTERNALS__.invoke = (c, a) => (c === name ? Promise.reject(text) : base(c, a));
    },
    [cmd, message] as const,
  );
}

async function shot(page: Page, name: string) {
  await page.screenshot({ path: `${DIR}/${name}.png`, omitBackground: true, animations: "disabled" });
}

test("Gmail com token revogado oferece reconectar o Google", async ({ browser }) => {
  const page = await fullScene(browser, { before: (p) => failCommand(p, "gmail_summary") });
  await openTab(page, "Gmail");
  await settle(page, 700);
  if (SHOT === "after") await expect(page.getByRole("button", { name: "Reconectar Google" })).toBeVisible();
  else await expect(page.getByRole("alert").filter({ hasText: "invalid_grant" })).toBeVisible();
  await page.waitForTimeout(300);
  await shot(page, SHOT);
  await page.context().close();
});

test("Agenda com token revogado oferece reconectar o Google", async ({ browser }) => {
  const page = await fullScene(browser, { before: (p) => failCommand(p, "agenda_today") });
  await openTab(page, "Agenda");
  await settle(page, 700);
  if (SHOT === "after") await expect(page.getByRole("button", { name: "Reconectar Google" })).toBeVisible();
  else await expect(page.getByRole("alert").filter({ hasText: "invalid_grant" })).toBeVisible();
  await page.waitForTimeout(300);
  await shot(page, `${SHOT}-agenda`);
  await page.context().close();
});
