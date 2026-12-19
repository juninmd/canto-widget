import { afterEach, beforeEach, expect, test } from "bun:test";
import { act } from "react";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import SkinPicker from "./SkinPicker";
import { applySkin } from "../../lib/theme";

beforeEach(() => localStorage.clear());
afterEach(() => {
  cleanup();
  localStorage.clear();
  document.documentElement.removeAttribute("data-skin");
});

test("each skin shows by name, not just by color", () => {
  render(<SkinPicker />);
  for (const name of ["Padrão", "Hueco Mundo", "Drácula", "Glass", "Aurora", "Claro", "Grafite", "Seguir o sistema"]) {
    expect(screen.getByRole("radio", { name })).toBeTruthy();
  }
});

test("picking a skin applies it to the document and is remembered", () => {
  render(<SkinPicker />);
  fireEvent.click(screen.getByRole("radio", { name: "Glass" }));
  expect(document.documentElement.dataset.skin).toBe("glass");
  expect(screen.getByRole("radio", { name: "Glass" }).getAttribute("aria-checked")).toBe("true");
  cleanup();
  render(<SkinPicker />);
  expect(screen.getByRole("radio", { name: "Glass" }).getAttribute("aria-checked")).toBe("true");
});

test("external skin changes (profiles, command palette) update the checked radio immediately", () => {
  render(<SkinPicker />);
  act(() => {
    applySkin("dracula");
  });
  expect(screen.getByRole("radio", { name: "Drácula" }).getAttribute("aria-checked")).toBe("true");
  expect(screen.getByRole("radio", { name: "Padrão" }).getAttribute("aria-checked")).toBe("false");
});
