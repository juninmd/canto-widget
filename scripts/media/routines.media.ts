import { test } from "@playwright/test";
import { mockRoutines } from "../../e2e/routinesFixture";
import { shoot } from "./out";
import { fullScene, openTab } from "./scene";
import { settle } from "./stage";

test("routines: the track of the day, with a webhook that failed", async ({ browser }) => {
  const page = await fullScene(browser);
  await openTab(page, "Rotinas");
  await shoot(page, "routines");
});

test("routines: the form with a page, a program and a webhook", async ({ browser }) => {
  const page = await fullScene(browser, { height: 860 });
  await openTab(page, "Rotinas");
  await page.getByRole("button", { name: "editar" }).click();
  await settle(page, 400);
  await shoot(page, "routines-form");
});

test("routines: empty tab with examples", async ({ browser }) => {
  const page = await fullScene(browser, { before: (p) => mockRoutines(p, []) });
  await openTab(page, "Rotinas");
  await shoot(page, "routines-empty");
});
