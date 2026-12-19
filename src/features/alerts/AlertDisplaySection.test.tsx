import { afterEach, beforeEach, expect, test } from "bun:test";
import { act } from "react";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import AlertDisplaySection from "./AlertDisplaySection";
import { loadDisplay, saveDisplay } from "./alertPrefs";

beforeEach(() => localStorage.clear());
afterEach(() => {
  cleanup();
  localStorage.clear();
});

test("the one-card-per-PR mode is the default and every choice is stored for the pop-up window", () => {
  render(<AlertDisplaySection />);
  expect(screen.getByRole("radio", { name: /Um cartão por PR/ }).getAttribute("aria-checked")).toBe("true");
  fireEvent.click(screen.getByRole("radio", { name: /Pilha com limite/ }));
  fireEvent.click(screen.getByRole("radio", { name: "Vertical" }));
  expect(loadDisplay()).toMatchObject({ mode: "stack", layout: "v", autoClose: false });
});

test("the time choices only work once auto close is on, and offer 5s to 5min", () => {
  render(<AlertDisplaySection />);
  const times = screen.getAllByRole("radio").filter((r) => /^\d+(s|min)$/.test(r.textContent ?? ""));
  expect(times.map((r) => r.textContent)).toEqual(["5s", "10s", "15s", "30s", "1min", "5min"]);
  expect(times.every((r) => (r as HTMLButtonElement).disabled)).toBe(true);
  fireEvent.click(screen.getByLabelText("Fechar avisos sozinhos"));
  fireEvent.click(screen.getByRole("radio", { name: "1min" }));
  expect(loadDisplay()).toMatchObject({ autoClose: true, seconds: 60 });
});

test("external alert display updates reflect immediately in the section", () => {
  render(<AlertDisplaySection />);
  act(() => {
    saveDisplay({ mode: "stack", layout: "v", autoClose: true, seconds: 30 });
  });
  expect(screen.getByRole("radio", { name: /Pilha com limite/ }).getAttribute("aria-checked")).toBe("true");
  expect((screen.getByLabelText("Fechar avisos sozinhos") as HTMLInputElement).checked).toBe(true);
});
