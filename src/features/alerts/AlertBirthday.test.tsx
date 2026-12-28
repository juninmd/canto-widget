import { afterEach, beforeEach, expect, mock, test } from "bun:test";
import { act } from "react";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import type { AgendaItem } from "../../lib/api";

const calls: { cmd: string; args: Record<string, unknown> }[] = [];
const events: { name: string; payload: unknown }[] = [];

mock.module("@tauri-apps/api/core", () => ({
  invoke: (cmd: string, args: Record<string, unknown> = {}) => {
    calls.push({ cmd, args });
    return Promise.resolve(null);
  },
}));
mock.module("@tauri-apps/api/event", () => ({
  emit: (name: string, payload: unknown) => {
    events.push({ name, payload });
    return Promise.resolve();
  },
  listen: () => Promise.resolve(() => {}),
}));
mock.module("./sound", () => ({ playAlert: () => {} }));

const { default: Alert } = await import("./Alert");

const base = { start: "", end: "", all_day: false, location: "", meet: "", link: "" };
const marina = { name: "Marina Lopes", nickname: "Mari", phones: ["+55 11 95555-0004"], photo: "", age: 30 };
const davi = { name: "Davi Rocha", nickname: "", phones: [], photo: "", age: null };
const today: AgendaItem = { ...base, id: "birthday:today:2026-10-12", title: "2 aniversários hoje", description: "Davi Rocha\nMarina Lopes (faz 30 anos)", tag: "today", people: [davi, marina] };
const eve: AgendaItem = { ...base, id: "birthday:eve:2026-10-13", title: "Aniversário amanhã: Marina Lopes", description: "faz 30 anos", tag: "eve", people: [marina] };

async function show(list: AgendaItem[], onDismiss = (_id: string) => {}) {
  render(<Alert events={list} onDismiss={onDismiss} />);
  await act(async () => {});
}

beforeEach(() => {
  calls.length = 0;
  events.length = 0;
});
afterEach(cleanup);

test("on the day everyone is listed and whoever has a number can be greeted, by the nickname", async () => {
  await show([today]);
  expect(screen.getByText("Davi Rocha")).toBeTruthy();
  expect(screen.getByText("faz 30 anos")).toBeTruthy();
  expect(screen.queryByLabelText("dar parabéns a Davi Rocha no WhatsApp") === null).toBe(true);
  fireEvent.click(screen.getByLabelText("dar parabéns a Marina Lopes no WhatsApp"));
  const url = String(calls.find((c) => c.cmd === "open_link")?.args.url);
  expect(url.startsWith("https://wa.me/5511955550004?text=")).toBe(true);
  expect(decodeURIComponent(url)).toContain("Feliz aniversário, Mari!");
});

test("the day before nobody is offered an early greeting", async () => {
  await show([eve]);
  expect(screen.getByText("faz 30 anos")).toBeTruthy();
  expect(screen.queryByLabelText("dar parabéns a Marina Lopes no WhatsApp") === null).toBe(true);
});

test("open Contacts leads to the tab and closes the alert", async () => {
  const gone: string[] = [];
  await show([eve], (id) => gone.push(id));
  await act(async () => {
    fireEvent.click(screen.getByText("abrir Contatos"));
  });
  expect(events).toEqual([{ name: "canto://open-tab", payload: "contacts" }]);
  expect(gone).toEqual([eve.id]);
});

test("the pending strip tells today's birthday from tomorrow's", async () => {
  await show([today, eve]);
  expect(screen.getByText("aniversário hoje")).toBeTruthy();
  expect(screen.getByText("aniversário amanhã")).toBeTruthy();
});
