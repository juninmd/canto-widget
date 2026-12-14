import { afterEach, beforeEach, expect, mock, test } from "bun:test";
import { act } from "react";
import { cleanup, render, screen } from "@testing-library/react";
import type { AgendaItem } from "../../lib/api";

const calls: { cmd: string; args: Record<string, unknown> }[] = [];
let estimate: { minutes: number; leave_at: number } | null = null;
mock.module("@tauri-apps/api/core", () => ({
  invoke: (cmd: string, args: Record<string, unknown> = {}) => {
    calls.push({ cmd, args });
    return Promise.resolve(cmd === "leave_estimate" ? estimate : null);
  },
}));

const { default: AgendaHero } = await import("./AgendaHero");

const NOW = new Date(2026, 8, 18, 13, 0);
const lunch = (location: string): AgendaItem => ({
  id: "a",
  title: "Almoço com cliente",
  start: new Date(2026, 8, 18, 14, 30).toISOString(),
  end: new Date(2026, 8, 18, 15, 30).toISOString(),
  all_day: false,
  location,
  meet: "",
  link: "",
  organizer: "",
  guests: 0,
  description: "",
  response: "accepted",
});
const props = { now: NOW, clashes: new Map<string, string[]>(), onDetails: () => {}, onOpen: () => {} };

beforeEach(() => {
  calls.length = 0;
  estimate = null;
});
afterEach(cleanup);

async function show(item: AgendaItem) {
  render(<AgendaHero {...props} items={[item]} />);
  await act(async () => {});
}

test("a meeting with an address shows when to leave, from what Rust estimated", async () => {
  estimate = { minutes: 28, leave_at: new Date(2026, 8, 18, 13, 52).getTime() };
  await show(lunch("Rua Exemplo, 120"));
  expect(calls.find((c) => c.cmd === "leave_estimate")?.args).toEqual({ location: "Rua Exemplo, 120", startMs: new Date(2026, 8, 18, 14, 30).getTime() });
  const chip = document.querySelector("[data-leave]");
  expect(chip?.textContent).toContain("28 min de carro");
  expect(chip?.textContent).toMatch(/saia às 13[:.]52/);
});

test("past the leaving time the chip says to leave now", async () => {
  estimate = { minutes: 28, leave_at: new Date(2026, 8, 18, 12, 59).getTime() };
  await show(lunch("Rua Exemplo, 120"));
  expect(document.querySelector("[data-leave]")?.textContent).toBe("saia agora · 28 min de carro");
});

test("no address, no question to Rust and no chip; a switched-off notice (null) shows nothing", async () => {
  await show(lunch(""));
  expect(calls.some((c) => c.cmd === "leave_estimate")).toBe(false);
  cleanup();
  await show(lunch("Rua Exemplo, 120"));
  expect(document.querySelector("[data-leave]")).toBeNull();
  expect(screen.getByText("Almoço com cliente")).toBeTruthy();
});
