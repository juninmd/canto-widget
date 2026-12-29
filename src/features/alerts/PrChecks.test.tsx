import { afterEach, expect, mock, test } from "bun:test";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import type { PrJob } from "../../lib/api";

const opened: unknown[] = [];
mock.module("@tauri-apps/api/core", () => ({ invoke: (cmd: string, args: unknown) => (cmd === "open_link" && opened.push(args), Promise.resolve(null)) }));
const { default: PrChecks } = await import("./PrChecks");

const job = (name: string, state: PrJob["state"], n: number, seconds = 0): PrJob => ({ name, state, seconds, url: `https://github.com/a/b/runs/${n}`, stage: "", label: "" });
afterEach(cleanup);

test("a repeated failure is one chip that opens up into each run", () => {
  render(<PrChecks jobs={[job("lint", "failure", 1, 38), job("lint", "failure", 2, 44), job("test", "success", 3, 187)]} />);
  fireEvent.click(screen.getByRole("button", { name: "lint: falhou ×2" }));
  expect(opened, "there is no single page for two runs").toEqual([]);
  fireEvent.click(screen.getByRole("button", { name: "lint: falhou (44s)" }));
  expect(opened).toEqual([{ url: "https://github.com/a/b/runs/2" }]);
  expect(screen.getByRole("button", { name: "test: passou (3m 7s)" })).toBeTruthy();
});

test("the count is only for who can't see the chips", () => {
  const { container } = render(<PrChecks jobs={[job("lint", "failure", 1), job("test", "success", 2)]} />);
  expect(container.textContent).not.toMatch(/\d+ de \d+/);
  expect(screen.getByRole("region").getAttribute("aria-label")).toBe("1 de 2 falharam");
});
