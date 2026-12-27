import { expect, test } from "@playwright/test";
import { calls, goTab, mockTauri } from "./mock";

const at = (h: number) => {
  const d = new Date();
  d.setHours(h, 0, 0, 0);
  return d.toISOString();
};
const shift = { id: "ics:1", title: "Plantão da noite", start: at(22), end: at(23), all_day: false, location: "", meet: "", link: "", response: "", calendar: "Escala" };
const feed = { id: "c1", name: "Escala", host: "escala.example.com", on: true, read_at: Date.now(), error: "" };

test("other calendars: an address is added by keyboard and its events carry the calendar name", async ({ page }) => {
  await page.clock.setFixedTime(new Date(new Date().setHours(9, 0, 0, 0)));
  await mockTauri(page, { fixed: { agenda_today: [shift], calendars_list: [], calendars_add: [feed] } });
  await page.goto("/");
  await goTab(page, "Agenda");
  await expect(page.getByText("Plantão da noite").first()).toBeVisible();
  await expect(page.getByText("Escala", { exact: true }).first()).toBeVisible();

  await goTab(page, "Ajustes");
  await page.getByRole("searchbox", { name: "buscar ajuste" }).fill("outros calendários");
  const url = page.getByLabel("Endereço do calendário");
  await url.fill("https://escala.example.com/time.ics");
  await url.press("Enter");
  await expect(page.getByRole("switch", { name: /Escala/ })).toBeChecked();
  await expect(url).toHaveValue("");
  const sent = (await calls(page)).find((c) => c.cmd === "calendars_add");
  expect(sent?.args).toMatchObject({ url: "https://escala.example.com/time.ics" });
});
