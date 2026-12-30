import { afterEach, expect, test } from "bun:test";
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import type { AgendaItem } from "../../lib/api";
import AgendaWeek from "./AgendaWeek";

const WEEK = "2026-10-05";
const TODAY = "2026-10-09";
const NOW = new Date(2026, 9, 9, 10, 6);

const at = (day: number, h: number, m = 0) => new Date(2026, 9, day, h, m).toISOString();
const item = (id: string, title: string, day: number, from: [number, number], to: [number, number], extra: Partial<AgendaItem> = {}): AgendaItem => ({
  id, title, start: at(day, ...from), end: at(day, ...to), all_day: false, location: "", meet: "", link: "", response: "accepted", ...extra,
});

const base = {
  weekStart: WEEK,
  today: TODAY,
  selected: TODAY,
  now: NOW,
  onPickDay: () => {},
  onOpenEvent: () => {},
};

afterEach(cleanup);

test("renders Monday through Sunday with the event on its own day only", () => {
  const tuesday = item("tue", "Reunião de produto", 6, [14, 0], [15, 0], { location: "Sala Atlas" });
  const friday = item("fri", "Planejamento da sprint", 9, [10, 0], [10, 45]);
  render(<AgendaWeek {...base} items={[tuesday, friday]} />);
  const days = [...document.querySelectorAll<HTMLElement>("[data-week-day]")].map((el) => el.dataset.weekDay);
  expect(days).toEqual(["2026-10-05", "2026-10-06", "2026-10-07", "2026-10-08", "2026-10-09", "2026-10-10", "2026-10-11"]);
  const tuesdayColumn = document.querySelector<HTMLElement>('[data-week-column="2026-10-06"]')!;
  expect(within(tuesdayColumn).getByText("Reunião de produto")).toBeTruthy();
  expect(within(tuesdayColumn).getByText("Sala Atlas")).toBeTruthy();
  expect(within(tuesdayColumn).getByText("14:00")).toBeTruthy();
  const otherDays = [...document.querySelectorAll<HTMLElement>("[data-week-column]")].filter((el) => el.dataset.weekColumn !== "2026-10-06");
  expect(otherDays.every((el) => !el.textContent?.includes("Reunião de produto"))).toBe(true);
  expect(within(document.querySelector<HTMLElement>('[data-week-column="2026-10-09"]')!).getByText("Planejamento da sprint")).toBeTruthy();
});

test("an all-day chip comes before the timed events, and a multi-day event shows on each day it covers", () => {
  const allDay = item("home", "Home office", 5, [0, 0], [0, 0], { all_day: true, start: "2026-10-05", end: "2026-10-06" });
  const night = item("night", "Plantão da noite", 5, [23, 0], [25, 0]);
  render(<AgendaWeek {...base} items={[night, allDay]} />);
  const monday = within(document.querySelector<HTMLElement>('[data-week-column="2026-10-05"]')!);
  const mondayList = monday.getByRole("list", { name: "eventos do dia" });
  expect([...mondayList.querySelectorAll("li")].map((li) => li.textContent)).toEqual(["Home office", "23:00Plantão da noite"]);
  const tuesday = within(document.querySelector<HTMLElement>('[data-week-column="2026-10-06"]')!);
  expect(tuesday.getByText("Plantão da noite")).toBeTruthy();
  expect(tuesday.getByText("até 01:00")).toBeTruthy();
});

test("clicking a day header picks that day and clicking an event opens it on its own day", () => {
  const picked: string[] = [];
  const opened: [string, string][] = [];
  const tuesday = item("tue", "Reunião de produto", 6, [14, 0], [15, 0]);
  render(
    <AgendaWeek
      {...base}
      items={[tuesday]}
      onPickDay={(d) => picked.push(d)}
      onOpenEvent={(id, d) => opened.push([id, d])}
    />,
  );
  fireEvent.click(document.querySelector<HTMLElement>('[data-week-day="2026-10-07"]')!);
  expect(picked).toEqual(["2026-10-07"]);
  fireEvent.click(screen.getByRole("button", { name: "14:00 Reunião de produto" }));
  expect(opened).toEqual([["tue", "2026-10-06"]]);
});

test("the now line appears only on today, between its timed events", () => {
  render(<AgendaWeek {...base} items={[item("fri", "Almoço", 9, [12, 0], [13, 0])]} />);
  const friday = within(document.querySelector<HTMLElement>('[data-week-column="2026-10-09"]')!);
  expect(friday.getByLabelText("agora 10:06").textContent).toContain("10:06");
  expect(document.querySelectorAll('[aria-label^="agora "]').length).toBe(1);
});

test("privacy blurs titles and locations, keeps times sharp and hides the title from tooltips and screen readers", () => {
  const tuesday = item("tue", "Reunião sigilosa", 6, [14, 0], [15, 0], { location: "Sala Secreta" });
  const allDay = item("home", "Home office", 5, [0, 0], [0, 0], { all_day: true, start: "2026-10-05", end: "2026-10-06" });
  render(<AgendaWeek {...base} items={[tuesday, allDay]} privacy />);
  const title = screen.getByText("Reunião sigilosa");
  expect(title.className).toContain("blur-sm");
  expect(screen.getByText("Sala Secreta").className).toContain("blur-sm");
  const time = screen.getByText("14:00");
  expect(time.className).not.toContain("blur-sm");
  const eventButton = screen.getByRole("button", { name: "14:00" });
  expect(eventButton.getAttribute("title")).toBeNull();
  expect(eventButton.getAttribute("aria-label")).not.toContain("Reunião sigilosa");
  expect(screen.getByText("Home office").className).toContain("blur-sm");
  expect(screen.getByRole("button", { name: "dia inteiro" }).getAttribute("title")).toBeNull();
});

test("shows a loading skeleton until the week arrives", () => {
  render(<AgendaWeek {...base} items={[]} loading />);
  expect(screen.getByRole("status").textContent).toContain("carregando a agenda");
});
