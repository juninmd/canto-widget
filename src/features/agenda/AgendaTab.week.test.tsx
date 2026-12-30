import { afterEach, beforeEach, expect, mock, test } from "bun:test";
import { act } from "react";
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import type { AgendaItem } from "../../lib/api";
import type { Agenda } from "./useAgenda";

const calls: { cmd: string; args?: Record<string, unknown> }[] = [];
let events: AgendaItem[] = [];
mock.module("@tauri-apps/api/event", () => ({ listen: () => Promise.resolve(() => {}) }));
mock.module("@tauri-apps/api/core", () => ({
  invoke: (cmd: string, args?: Record<string, unknown>) => {
    calls.push({ cmd, args });
    if (cmd === "agenda_today") {
      const from = Date.parse(String(args?.timeMin));
      const to = Date.parse(String(args?.timeMax));
      return Promise.resolve(events.filter((e) => Date.parse(e.start) < to && Date.parse(e.end) > from));
    }
    if (cmd === "tasks_for_day") return Promise.resolve([]);
    return Promise.resolve(null);
  },
}));

const { default: AgendaTab } = await import("./AgendaTab");
const { savePicked } = await import("./agendaPicked");

const TODAY = "2026-10-09";
const at = (day: number, h: number, m = 0) => new Date(2026, 9, day, h, m).toISOString();
const ev = (id: string, title: string, day: number, from: [number, number], to: [number, number], extra: Partial<AgendaItem> = {}): AgendaItem => ({
  id, title, start: at(day, ...from), end: at(day, ...to), all_day: false, location: "", meet: "", link: "", response: "accepted", ...extra,
});
const week = (): AgendaItem[] => [
  ev("tue", "Reunião de produto", 6, [14, 0], [15, 0], { location: "Sala Atlas", link: "https://calendar.google.com/event?eid=tue" }),
  ev("fri", "Almoço do time", 9, [11, 0], [12, 0]),
  ev("next", "Retrospectiva", 12, [9, 0], [10, 0]),
];
const live: Agenda = { items: [ev("fri", "Almoço do time", 9, [11, 0], [12, 0])], loading: false, error: "", reload: () => Promise.resolve() };
const now = () => new Date(2026, 9, 9, 10, 6);
const settle = async () => {
  for (let i = 0; i < 4; i++) await act(async () => {});
};
const ranges = () => calls.filter((c) => c.cmd === "agenda_today").map((c) => [String(c.args?.timeMin), String(c.args?.timeMax)]);

async function weekView() {
  render(<AgendaTab agenda={live} today={TODAY} now={now} onError={() => {}} />);
  await settle();
  await act(async () => {
    fireEvent.click(screen.getByRole("button", { name: "Semana" }));
  });
  await settle();
}

beforeEach(() => {
  calls.length = 0;
  events = week();
  localStorage.removeItem("canto.agendaView");
});
afterEach(() => {
  cleanup();
  savePicked(null);
  localStorage.removeItem("canto.agendaView");
});

test("Semana fetches Monday through Sunday, shows the seven columns and skips the day's tasks", async () => {
  await weekView();
  const last = ranges().at(-1)!;
  expect(last).toEqual([new Date(2026, 9, 5, 0, 0, 0).toISOString(), new Date(2026, 9, 11, 23, 59, 59).toISOString()]);
  expect(screen.getByRole("button", { name: "Semana" }).getAttribute("aria-pressed")).toBe("true");
  expect(document.querySelectorAll("[data-week-day]").length).toBe(7);
  const tuesday = document.querySelector<HTMLElement>('[data-week-column="2026-10-06"]')!;
  expect(within(tuesday).getByText("Reunião de produto")).toBeTruthy();
  expect(within(document.querySelector<HTMLElement>('[data-week-column="2026-10-07"]')!).queryByText("Reunião de produto")).toBeNull();
  const taskCalls = () => calls.filter((c) => c.cmd === "tasks_for_day").length;
  await act(async () => {
    fireEvent.click(screen.getByRole("button", { name: "Hoje" }));
  });
  await settle();
  const before = taskCalls();
  await act(async () => {
    fireEvent.click(screen.getByRole("button", { name: "Semana" }));
  });
  await settle();
  expect(taskCalls(), "week view does not read the selected day's tasks").toBe(before);
});

test("clicking a day column opens Hoje on that day", async () => {
  await weekView();
  await act(async () => {
    fireEvent.click(document.querySelector<HTMLElement>('[data-week-day="2026-10-06"]')!);
  });
  await settle();
  expect(screen.getByRole("button", { name: "Hoje" }).getAttribute("aria-pressed")).toBe("true");
  expect((screen.getByLabelText("Escolher o dia da agenda") as HTMLInputElement).value).toBe("2026-10-06");
  expect(ranges().at(-1)).toEqual([new Date(2026, 9, 6, 0, 0, 0).toISOString(), new Date(2026, 9, 6, 23, 59, 59).toISOString()]);
  expect(screen.getByRole("button", { name: /^Reunião de produto/ })).toBeTruthy();
});

test("clicking an event in the week opens its details on its own day", async () => {
  await weekView();
  await act(async () => {
    fireEvent.click(screen.getByRole("button", { name: "14:00 Reunião de produto" }));
  });
  await settle();
  expect((screen.getByLabelText("Escolher o dia da agenda") as HTMLInputElement).value).toBe("2026-10-06");
  const card = screen.getByRole("button", { name: /^Reunião de produto/ });
  expect(card.getAttribute("aria-expanded")).toBe("true");
  expect(screen.getByText("Sala Atlas")).toBeTruthy();
  expect(screen.getByRole("button", { name: "abrir no Calendar" })).toBeTruthy();
});

test("arrows step from a mid-week today and return to the current week unpinned so J still joins it", async () => {
  events = [...week(), ev("wed", "Alinhamento", 7, [10, 0], [11, 0], { meet: "https://meet.example.com/wed" })];
  render(<AgendaTab agenda={{ ...live, items: [events[3]!] }} today="2026-10-07" now={() => new Date(2026, 9, 7, 10, 6)} onError={() => {}} />);
  await settle();
  await act(async () => {
    fireEvent.click(screen.getByRole("button", { name: "Semana" }));
  });
  await settle();
  await act(async () => {
    fireEvent.click(screen.getByRole("button", { name: "próxima semana" }));
  });
  await settle();
  expect(ranges().at(-1)).toEqual([new Date(2026, 9, 12, 0, 0, 0).toISOString(), new Date(2026, 9, 18, 23, 59, 59).toISOString()]);
  await act(async () => {
    fireEvent.click(screen.getByRole("button", { name: "semana anterior" }));
  });
  await settle();
  expect(ranges().at(-1)).toEqual([new Date(2026, 9, 5, 0, 0, 0).toISOString(), new Date(2026, 9, 11, 23, 59, 59).toISOString()]);
  expect(screen.queryByRole("button", { name: "hoje" })).toBeNull();
  await act(async () => {
    fireEvent.keyDown(window, { key: "j" });
  });
  expect(calls.filter((c) => c.cmd === "open_link").map((c) => c.args?.url)).toEqual(["https://meet.example.com/wed"]);
});

test("the week arrows and keys step seven days and hoje comes back, keeping the view across remounts", async () => {
  await weekView();
  await act(async () => {
    fireEvent.click(screen.getByRole("button", { name: "próxima semana" }));
  });
  await settle();
  expect(ranges().at(-1)).toEqual([new Date(2026, 9, 12, 0, 0, 0).toISOString(), new Date(2026, 9, 18, 23, 59, 59).toISOString()]);
  expect(screen.getByText("Retrospectiva")).toBeTruthy();
  await act(async () => {
    fireEvent.click(screen.getByRole("button", { name: "hoje" }));
  });
  await settle();
  expect(ranges().at(-1)).toEqual([new Date(2026, 9, 5, 0, 0, 0).toISOString(), new Date(2026, 9, 11, 23, 59, 59).toISOString()]);
  await act(async () => {
    fireEvent.keyDown(window, { key: "]" });
  });
  await settle();
  expect(screen.getByText("Retrospectiva")).toBeTruthy();
  await act(async () => {
    fireEvent.keyDown(window, { key: "h" });
  });
  await settle();
  expect(screen.getByText("Reunião de produto")).toBeTruthy();
  cleanup();
  render(<AgendaTab agenda={live} today={TODAY} now={now} onError={() => {}} />);
  await settle();
  expect(screen.getByRole("button", { name: "Semana" }).getAttribute("aria-pressed")).toBe("true");
  expect(screen.getByText("Reunião de produto")).toBeTruthy();
});
