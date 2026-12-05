import { afterEach, expect, test } from "bun:test";
import { applyDensity, loadDensity } from "./density";

afterEach(() => {
  localStorage.clear();
  delete document.documentElement.dataset.density;
});

test("applies the density to the document and persists the choice", () => {
  applyDensity("compacta");
  expect(document.documentElement.dataset.density).toBe("compacta");
  expect(loadDensity()).toBe("compacta");
});

test("defaults to 'padrao' with nothing saved or an unknown saved value", () => {
  expect(loadDensity()).toBe("padrao");
  localStorage.setItem("canto.densidade", "gigante");
  expect(loadDensity()).toBe("padrao");
});

test("still applies the density when storage refuses the write", () => {
  const real = Object.getOwnPropertyDescriptor(globalThis, "localStorage")!;
  Object.defineProperty(globalThis, "localStorage", {
    configurable: true,
    value: {
      setItem: () => {
        throw new Error("blocked");
      },
      getItem: () => null,
    },
  });
  try {
    applyDensity("compacta");
  } finally {
    Object.defineProperty(globalThis, "localStorage", real);
  }
  expect(document.documentElement.dataset.density).toBe("compacta");
});

test("falls back to the default when storage refuses the read", () => {
  const real = Object.getOwnPropertyDescriptor(globalThis, "localStorage")!;
  Object.defineProperty(globalThis, "localStorage", {
    configurable: true,
    value: {
      setItem: () => {},
      getItem: () => {
        throw new Error("blocked");
      },
    },
  });
  try {
    expect(loadDensity()).toBe("padrao");
  } finally {
    Object.defineProperty(globalThis, "localStorage", real);
  }
});
