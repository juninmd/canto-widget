import { afterEach, beforeEach, expect, test } from "bun:test";
import { act } from "react";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import DensityPicker from "./DensityPicker";
import { applyDensity } from "../../lib/density";

beforeEach(() => localStorage.clear());
afterEach(() => {
  cleanup();
  localStorage.clear();
  document.documentElement.removeAttribute("data-density");
});

test("each density option shows by name", () => {
  render(<DensityPicker />);
  for (const name of ["Compacta", "Padrão", "Confortável"]) {
    expect(screen.getByRole("radio", { name })).toBeTruthy();
  }
});

test("picking a density applies it to the document and is remembered", () => {
  render(<DensityPicker />);
  fireEvent.click(screen.getByRole("radio", { name: "Compacta" }));
  expect(document.documentElement.dataset.density).toBe("compacta");
  expect(screen.getByRole("radio", { name: "Compacta" }).getAttribute("aria-checked")).toBe("true");
  cleanup();
  render(<DensityPicker />);
  expect(screen.getByRole("radio", { name: "Compacta" }).getAttribute("aria-checked")).toBe("true");
});

test("external density changes update the checked radio immediately", () => {
  render(<DensityPicker />);
  act(() => {
    applyDensity("confortavel");
  });
  expect(screen.getByRole("radio", { name: "Confortável" }).getAttribute("aria-checked")).toBe("true");
});
