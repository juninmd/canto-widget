import { afterEach, expect, test } from "bun:test";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import DataTable, { type Column } from "./DataTable";

type Row = { id: string; name: string; n: number };
const rows: Row[] = [
  { id: "a", name: "Alfa", n: 2 },
  { id: "b", name: "Beta", n: 1 },
];
const columns: Column<Row>[] = [
  { key: "name", label: "Nome", render: (r) => r.name, sort: (r) => r.name },
  { key: "n", label: "Número", align: "right", render: (r) => r.n, sort: (r) => r.n },
];

afterEach(cleanup);

test("clickable rows are keyboard reachable, announce selection and activate with Enter or Space", () => {
  const picked: string[] = [];
  render(<DataTable label="Linhas" columns={columns} rows={rows} rowKey={(r) => r.id} onRow={(r) => picked.push(r.id)} selectedKey="b" />);

  const table = screen.getByRole("table", { name: "Linhas" });
  const bodyRows = [...table.querySelectorAll("tbody tr")];
  expect(bodyRows.map((r) => r.getAttribute("tabindex"))).toEqual(["0", "0"]);
  expect(bodyRows.map((r) => r.getAttribute("aria-selected"))).toEqual(["false", "true"]);
  expect(bodyRows[0].className).toContain("focus-visible:");

  fireEvent.keyDown(bodyRows[0], { key: "Enter" });
  fireEvent.keyDown(bodyRows[1], { key: " " });
  fireEvent.click(bodyRows[0]);
  expect(picked).toEqual(["a", "b", "a"]);
});

test("rows without an action are not fake controls, and sort headers toggle order", () => {
  render(<DataTable label="Linhas" columns={columns} rows={rows} rowKey={(r) => r.id} />);
  const bodyRows = [...screen.getByRole("table").querySelectorAll("tbody tr")];
  expect(bodyRows.every((r) => !r.hasAttribute("tabindex"))).toBe(true);

  cleanup();
  render(<DataTable label="Linhas" columns={columns} rows={rows} rowKey={(r) => r.id} />);
  fireEvent.click(screen.getByRole("button", { name: /Nome/ }));
  const names = () => [...screen.getByRole("table").querySelectorAll("tbody tr td:first-child")].map((td) => td.textContent);
  expect(names()).toEqual(["Alfa", "Beta"]);
  fireEvent.click(screen.getByRole("button", { name: /Nome/ }));
  expect(names()).toEqual(["Beta", "Alfa"]);
});
