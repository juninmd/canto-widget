import { afterEach, expect, test } from "bun:test";
import { SKINS, applySkin, followsSystem, loadSkin, onLightSkin, resolveSkin } from "./theme";

const original = window.matchMedia;
function system(light: boolean) {
  window.matchMedia = ((q: string) => ({ matches: light && q.includes("light"), media: q, addEventListener() {}, removeEventListener() {} })) as unknown as typeof window.matchMedia;
}

afterEach(() => {
  window.matchMedia = original;
  localStorage.clear();
});

test("following the system picks light by day and the dark default at night", () => {
  expect(resolveSkin("sistema", true)).toBe("claro");
  expect(resolveSkin("sistema", false)).toBe("padrao");
  expect(resolveSkin("dracula", true)).toBe("dracula");
  expect(resolveSkin("glass", true)).toBe("glass");
  expect(resolveSkin("glass", false)).toBe("glass");
});

test("applies the resolved skin to the document but keeps the 'sistema' choice", () => {
  system(true);
  applySkin("sistema");
  expect(document.documentElement.dataset.skin).toBe("claro");
  expect(document.documentElement.dataset.theme).toBe("canto-claro");
  expect(loadSkin()).toBe("sistema");
  system(false);
  applySkin(loadSkin());
  expect(document.documentElement.dataset.skin).toBe("padrao");
  expect(document.documentElement.dataset.theme).toBe("canto");
});

test("explicit glass skin is applied to the document and persisted", () => {
  applySkin("glass");
  expect(document.documentElement.dataset.skin).toBe("glass");
  expect(loadSkin()).toBe("glass");
});

test("glass follows the light or dark choice of the system and leaves nothing behind on other skins", () => {
  const root = document.documentElement;
  system(true);
  applySkin("glass");
  expect(root.dataset.tone).toBe("light");
  expect(onLightSkin()).toBe(true);
  expect(root.dataset.theme).toBe("canto-claro");
  const light = root.style.getPropertyValue("--color-panel");
  system(false);
  expect(followsSystem(loadSkin())).toBe(true);
  applySkin(loadSkin());
  expect(root.dataset.tone).toBe("dark");
  expect(root.style.getPropertyValue("--color-panel")).not.toBe(light);
  applySkin("grafite");
  expect(root.dataset.tone).toBeUndefined();
  expect(onLightSkin()).toBe(false);
  expect(root.style.getPropertyValue("--color-panel")).toBe("");
});

test("the graphite skin is offered, applied and persisted", () => {
  expect(SKINS.some((s) => s.id === "grafite")).toBe(true);
  applySkin("grafite");
  expect(document.documentElement.dataset.skin).toBe("grafite");
  expect(loadSkin()).toBe("grafite");
});

test("an unknown saved value falls back to the default", () => {
  localStorage.setItem("canto.skin", "neon");
  expect(loadSkin()).toBe("padrao");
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
    expect(loadSkin()).toBe("padrao");
  } finally {
    Object.defineProperty(globalThis, "localStorage", real);
  }
});
