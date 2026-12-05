import { afterEach, expect, mock, test } from "bun:test";
import { act } from "react";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import type { AgendaItem } from "../../lib/api";
import { t } from "../../i18n";

let saveFailWith = "";
mock.module("@tauri-apps/api/core", () => ({
  invoke: (cmd: string) => {
    if (cmd === "notes_search") return Promise.resolve({ total: 0, items: [] });
    if (cmd === "note_save") return saveFailWith ? Promise.reject(saveFailWith) : Promise.resolve(null);
    return Promise.resolve(null);
  },
}));
mock.module("@tauri-apps/api/event", () => ({ emit: () => Promise.resolve(), listen: () => Promise.resolve(() => {}) }));

const { default: AlertPrep } = await import("./AlertPrep");

const meeting: AgendaItem = {
  id: "e1",
  title: "Revisão de arquitetura",
  start: new Date(Date.now() + 3_600_000).toISOString(),
  end: "",
  all_day: false,
  location: "",
  meet: "",
  link: "",
};

afterEach(cleanup);

test("a failed note save says why and leaves the create button available", async () => {
  saveFailWith = "cofre bloqueado";
  await act(async () => {
    render(<AlertPrep event={meeting} />);
  });
  const create = () => screen.getByRole("button", { name: `＋ ${t("alert.prep.create")}` });
  await act(async () => {
    fireEvent.click(create());
  });
  expect(screen.getByRole("alert").textContent).toBe("cofre bloqueado");
  expect(create().hasAttribute("disabled")).toBe(false);
  saveFailWith = "";
});
