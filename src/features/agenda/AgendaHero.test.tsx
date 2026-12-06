import { afterEach, expect, test } from "bun:test";
import { cleanup, render, screen } from "@testing-library/react";
import type { AgendaItem } from "../../lib/api";
import AgendaHero from "./AgendaHero";

afterEach(cleanup);

function pastEvent(id: string, startHour: number): AgendaItem {
  return {
    id,
    title: `Reunião ${id}`,
    start: new Date(2026, 8, 18, startHour, 0).toISOString(),
    end: new Date(2026, 8, 18, startHour, 30).toISOString(),
    all_day: false,
    location: "",
    meet: "",
    link: "",
    organizer: "",
    guests: 0,
    description: "",
    response: "accepted",
  };
}

const after = new Date(2026, 8, 18, 19, 0);
const props = { now: after, clashes: new Map<string, string[]>(), onDetails: () => {}, onOpen: () => {} };

test("a day with one past meeting reads in the singular, not '1 reuniões'", () => {
  render(<AgendaHero {...props} items={[pastEvent("a", 9)]} />);
  const title = screen.getByRole("heading", { level: 2 });
  expect(title.textContent?.startsWith("1 reunião · ")).toBe(true);
  expect(title.textContent?.includes("reuniões")).toBe(false);
});

test("a day with two past meetings keeps the plural", () => {
  render(<AgendaHero {...props} items={[pastEvent("a", 9), pastEvent("b", 11)]} />);
  const title = screen.getByRole("heading", { level: 2 });
  expect(title.textContent?.startsWith("2 reuniões · ")).toBe(true);
});
