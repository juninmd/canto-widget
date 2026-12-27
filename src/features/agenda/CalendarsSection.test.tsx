import { afterEach, beforeEach, expect, mock, test } from "bun:test";
import { act } from "react";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import type { CalendarFeed } from "../../lib/api";

const calls: { cmd: string; args?: Record<string, unknown> }[] = [];
const heard = new Map<string, () => void>();
let list: CalendarFeed[] = [];
let refuse = "";

mock.module("@tauri-apps/api/core", () => ({
  invoke: (cmd: string, args?: Record<string, unknown>) => {
    calls.push({ cmd, args });
    if (cmd !== "calendars_list" && refuse) return Promise.reject(refuse);
    return Promise.resolve(list);
  },
}));
mock.module("@tauri-apps/api/event", () => ({
  listen: (event: string, cb: () => void) => {
    heard.set(event, cb);
    return Promise.resolve(() => {});
  },
}));
const { default: CalendarsSection } = await import("./CalendarsSection");

const feed = (over: Partial<CalendarFeed> = {}): CalendarFeed => ({ id: "c1", name: "Plantão", host: "exemplo.com", on: true, read_at: Date.now(), error: "", ...over });

beforeEach(() => {
  calls.length = 0;
  list = [];
  refuse = "";
});
afterEach(cleanup);

async function open() {
  render(<CalendarsSection onError={() => {}} />);
  await act(async () => {});
}
const field = () => screen.getByLabelText<HTMLInputElement>("Endereço do calendário");
const submit = () => act(async () => void fireEvent.submit(field().closest("form")!));

test("a pasted address is read, listed by name and host, and leaves the field", async () => {
  await open();
  fireEvent.change(field(), { target: { value: "webcal://exemplo.com/a.ics" } });
  list = [feed()];
  await submit();
  expect(calls.at(-1)).toEqual({ cmd: "calendars_add", args: { url: "webcal://exemplo.com/a.ics", name: "" } });
  expect(screen.getByText("Plantão")).toBeTruthy();
  expect(screen.getByText(/^exemplo\.com · lido/)).toBeTruthy();
  expect(field().value).toBe("");
});

test("an address that is not a calendar says why and stays in the field to be fixed", async () => {
  await open();
  fireEvent.change(field(), { target: { value: "https://exemplo.com" } });
  refuse = "o endereço não devolveu um calendário .ics";
  await submit();
  expect(screen.getByRole("alert").textContent).toContain(refuse);
  expect(field().value).toBe("https://exemplo.com");
});

test("a calendar can be hidden and removed", async () => {
  list = [feed()];
  await open();
  await act(async () => void fireEvent.click(screen.getByRole("switch")));
  expect(calls.at(-1)).toEqual({ cmd: "calendars_show", args: { id: "c1", on: false } });
  list = [];
  await act(async () => void fireEvent.click(screen.getByLabelText("Remover o calendário Plantão")));
  expect(calls.at(-1)).toEqual({ cmd: "calendars_remove", args: { id: "c1" } });
  expect(screen.queryByText("Plantão") === null).toBe(true);
});

test("a reading that fails in the background shows on its line", async () => {
  list = [feed()];
  await open();
  list = [feed({ error: "fora do ar" })];
  await act(async () => heard.get("canto://calendars")!());
  expect(screen.getByText("Não deu para ler agora: fora do ar")).toBeTruthy();
});
