import { test } from "@playwright/test";
import type { AgendaItem, CalendarFeed } from "../../src/lib/api";
import { EVENTS, seedAgenda } from "./data-agenda";
import { fullScene, openTab } from "./scene";
import { NOW, settle } from "./stage";

const APP = "docs/prints/app";
const feed = (id: string, name: string, host: string): CalendarFeed => ({ id, name, host, on: true, read_at: NOW.getTime(), error: "" });
const FEEDS = [feed("c1", "Feriados no Brasil", "calendario.example.com"), feed("c2", "Plantão do time", "escala.example.com")];

const from = (calendar: string, over: Partial<AgendaItem>): AgendaItem => ({
  id: `ics:${over.title}`, title: "", start: "", end: "", all_day: false, location: "", meet: "", link: "", response: "", calendar, ...over,
});
const at = (h: number) => new Date(2026, 9, 9, h).toISOString();
const OTHERS = [
  from("Plantão do time", { title: "Plantão da noite", start: at(19), end: at(22) }),
  from("Feriados no Brasil", { title: "Ponto facultativo", start: at(0), end: new Date(2026, 9, 9, 23, 59).toISOString(), all_day: true }),
];

test("outros calendários em Ajustes e na Agenda", async ({ browser }) => {
  const page = await fullScene(browser, {
    fixed: { calendars_list: FEEDS },
    before: (p) => seedAgenda(p, [...EVENTS, ...OTHERS]),
  });
  await openTab(page, "Agenda");
  await page.getByText("Plantão da noite").first().evaluate((el) => el.scrollIntoView({ block: "center" }));
  await settle(page, 1800);
  await page.screenshot({ path: `${APP}/189-agenda-outros-calendarios.png`, omitBackground: true });

  await openTab(page, "Ajustes", 1800);
  await page.getByRole("searchbox", { name: "buscar ajuste" }).fill("outros calendários");
  const heading = page.getByRole("heading", { name: "Outros calendários" });
  await heading.evaluate((el) => el.scrollIntoView({ block: "center" }));
  // Real wait: the page clock is frozen, and the CSS entrance animations run on the real one.
  await page.waitForTimeout(1500);
  await settle(page, 1200);
  await page.screenshot({ path: `${APP}/188-ajustes-outros-calendarios.png`, omitBackground: true });
});
