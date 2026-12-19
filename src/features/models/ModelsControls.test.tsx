import { afterEach, beforeEach, expect, mock, test } from "bun:test";
import { act } from "react";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import type { ModelRow, ModelsView } from "../../lib/api";
import { modelRow } from "./modelsTestRow";

let view: ModelsView;
const calls: { cmd: string; args: Record<string, unknown> }[] = [];

mock.module("@tauri-apps/api/core", () => ({
  invoke: (cmd: string, args: Record<string, unknown>) => {
    calls.push({ cmd, args });
    if (cmd === "models_get") return Promise.resolve(view);
    if (cmd === "open_link") return Promise.reject("sem navegador padrão");
    if (cmd === "models_alerts_set") return Promise.resolve(args.enabled);
    return Promise.resolve(null);
  },
}));

const { default: ModelsTab } = await import("./ModelsTab");

const row = (id: string, name: string, creator: string, rank: number, score: number, price: number | null, speed: number | null, badge: ModelRow["badge"] = null, sheet: Partial<ModelRow> = {}): ModelRow =>
  modelRow({ id, name, creator, score, price, speed, rank, badge, ...sheet });

const models = [
  row("a", "Aurora 4", "Lumen Labs", 1, 73.2, 3.44, 142.7, "new"),
  row("n", "Nimbus Ultra", "Stratos", 2, 70, 0.9, 310, "up"),
  row("o", "Orca Think", "Pelagic AI", 3, 61.5, null, 95),
  row("b", "Brisa Mini", "Vento", 4, 40, 0.1, null),
];

function connected(extra: Partial<ModelsView> = {}): ModelsView {
  return { alerts: false, models, total: 187, fetched_at: Date.now() - 2 * 3_600_000, next_fetch_at: Date.now() + 3_600_000, throttled: false, error: null, index: "5.0", ...extra };
}

async function show() {
  render(<ModelsTab />);
  await act(async () => {});
}

const names = () => [...document.querySelectorAll("[data-model]")].map((li) => li.getAttribute("data-model"));

beforeEach(() => {
  calls.length = 0;
  view = connected();
});
afterEach(cleanup);

test("the inline error banner offers a retry that clears the alert when the fetch recovers", async () => {
  view = connected({ error: "limite diário da API atingido" });
  await show();
  expect(screen.getByRole("alert").textContent).toContain("limite diário da API atingido");
  view = connected();
  await act(async () => fireEvent.click(screen.getByRole("button", { name: "tentar de novo" })));
  await act(async () => {});
  expect(screen.queryByRole("alert")).toBeNull();
  expect(calls.filter((c) => c.cmd === "models_get").at(-1)?.args).toEqual({ force: false });
});

test("the bell and chips expose pressed state and fit the minimum hit target", async () => {
  view = connected({ models: models.map((m, i) => ({ ...m, open_weights: i === 0, reasoning: i === 1 })) });
  await show();
  const group = screen.getByRole("button", { name: "agrupar níveis" });
  expect(group.getAttribute("aria-pressed")).toBe("false");
  expect(group.className).toContain("canto-hit");
  await act(async () => fireEvent.click(group));
  expect(group.getAttribute("aria-pressed")).toBe("true");
  const filter = screen.getByRole("button", { name: "pesos abertos" });
  expect(filter.getAttribute("aria-pressed")).toBe("false");
  await act(async () => fireEvent.click(filter));
  expect(filter.getAttribute("aria-pressed")).toBe("true");
  expect(names()).toEqual(["a"]);
  const bell = screen.getByRole("button", { name: "avisar quando o top 10 mudar" });
  expect(bell.className).toContain("canto-hit");
  expect(bell.className).toContain("size-7");
  localStorage.clear();
});

test("a search with no matches shows the empty state and clears both search and filters", async () => {
  view = connected({ models: models.map((m, i) => ({ ...m, open_weights: i === 0 })) });
  await show();
  await act(async () => fireEvent.click(screen.getByRole("button", { name: "pesos abertos" })));
  fireEvent.change(screen.getByRole("searchbox", { name: "buscar modelos" }), { target: { value: "zzz" } });
  expect(screen.getByText("nada encontrado para “zzz”")).toBeTruthy();
  await act(async () => fireEvent.click(screen.getByRole("button", { name: "limpar filtros" })));
  expect(names()).toEqual(["a", "n", "o", "b"]);
  expect(screen.getByRole("button", { name: "pesos abertos" }).getAttribute("aria-pressed")).toBe("false");
  expect((screen.getByRole("searchbox", { name: "buscar modelos" }) as HTMLInputElement).value).toBe("");
});

test("pressing Down in the search field moves focus to the first ranked model", async () => {
  await show();
  const search = screen.getByRole("searchbox", { name: "buscar modelos" });
  fireEvent.keyDown(search, { key: "ArrowDown" });
  expect(document.activeElement).toBe(screen.getByTitle("ver a ficha de Aurora 4"));
});

test("the picker combobox moves through options with arrows, adds with Enter and closes with Escape", async () => {
  localStorage.setItem("canto.models.compare", JSON.stringify(["a"]));
  await show();
  await act(async () => fireEvent.click(screen.getByText("Comparar · 1")));
  await act(async () => fireEvent.click(screen.getByText("+ modelo")));
  const input = screen.getByRole("combobox", { name: "buscar nome ou empresa" });
  expect(input.getAttribute("aria-expanded")).toBe("true");
  expect(screen.getAllByRole("option")).toHaveLength(3);
  fireEvent.keyDown(input, { key: "ArrowDown" });
  expect(screen.getAllByRole("option")[1].getAttribute("aria-selected")).toBe("true");
  fireEvent.keyDown(input, { key: "ArrowUp" });
  expect(screen.getAllByRole("option")[0].getAttribute("aria-selected")).toBe("true");
  fireEvent.keyDown(input, { key: "ArrowDown" });
  await act(async () => fireEvent.keyDown(input, { key: "Enter" }));
  expect(JSON.parse(localStorage.getItem("canto.models.compare")!)).toEqual(["a", "o"]);
  expect(screen.queryByRole("listbox")).toBeNull();
  await act(async () => fireEvent.click(screen.getByText("+ modelo")));
  const again = screen.getByRole("combobox", { name: "buscar nome ou empresa" });
  fireEvent.keyDown(again, { key: "Escape" });
  expect(screen.queryByRole("listbox")).toBeNull();
  expect(document.activeElement).toBe(screen.getByRole("button", { name: "+ modelo" }));
  localStorage.clear();
});

test("the comparison table's differences-only switch hides rows where every picked model agrees", async () => {
  localStorage.setItem("canto.models.compare", JSON.stringify(["a", "n"]));
  await show();
  await act(async () => fireEvent.click(screen.getByText("Comparar · 2")));
  expect(screen.getByText("Raciocínio")).toBeTruthy();
  const before = screen.getByRole("table").querySelectorAll("tbody tr").length;
  fireEvent.click(screen.getByRole("checkbox", { name: "só diferenças" }));
  expect(screen.queryByText("Raciocínio")).toBeNull();
  expect(screen.getByRole("table").querySelectorAll("tbody tr").length).toBeLessThan(before);
  expect(screen.getByText("Empresa")).toBeTruthy();
  localStorage.clear();
});
