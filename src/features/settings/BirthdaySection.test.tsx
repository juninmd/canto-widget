import { afterEach, beforeEach, expect, mock, test } from "bun:test";
import { act } from "react";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";

const DEFAULTS = { today: true, today_hour: 9, eve: true, eve_hour: 18 };
let saved = DEFAULTS;
const sent: (typeof DEFAULTS)[] = [];
let fail = false;

mock.module("@tauri-apps/api/core", () => ({
  invoke: (cmd: string, args: { config?: typeof DEFAULTS }) => {
    if (cmd === "birthday_alerts_set" && args.config) {
      sent.push(args.config);
      if (fail) return Promise.reject("não consegui salvar");
      saved = args.config;
    }
    return Promise.resolve(saved);
  },
}));

const { default: BirthdaySection } = await import("./BirthdaySection");

const TODAY = "avisar os aniversários do dia";
const TODAY_AT = "aviso do dia, a partir das";
const EVE = "avisar na véspera quem faz aniversário amanhã";
const EVE_AT = "aviso da véspera, a partir das";
const box = (label: string) => screen.getByLabelText(label) as HTMLInputElement;

beforeEach(() => {
  saved = DEFAULTS;
  sent.length = 0;
  fail = false;
});
afterEach(cleanup);

async function show() {
  render(<BirthdaySection onError={() => {}} />);
  await act(async () => {});
}

test("each alert has its own switch and hour, and one off leaves the other alone", async () => {
  await show();
  expect([box(TODAY_AT).value, box(EVE_AT).value]).toEqual(["9", "18"]);
  await act(async () => {
    fireEvent.click(box(EVE));
  });
  await act(async () => {
    fireEvent.change(box(TODAY_AT), { target: { value: "7" } });
  });
  expect(sent).toEqual([
    { ...DEFAULTS, eve: false },
    { ...DEFAULTS, eve: false, today_hour: 7 },
  ]);
  expect([box(EVE_AT).disabled, box(TODAY_AT).disabled]).toEqual([true, false]);
});

test("a refused save says why and puts the saved choice back", async () => {
  await show();
  fail = true;
  await act(async () => {
    fireEvent.click(box(TODAY));
  });
  expect(screen.getByRole("alert").textContent).toContain("não consegui salvar");
  expect(box(TODAY).checked).toBe(true);
});
