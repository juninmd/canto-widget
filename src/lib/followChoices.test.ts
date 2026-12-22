import { afterEach, expect, test } from "bun:test";
import { saveChoice } from "../i18n/language";
import { applyDensity } from "./density";
import { followChoices, page } from "./followChoices";
import { applySkin } from "./theme";

const realReload = page.reload;
afterEach(() => {
  page.reload = realReload;
  localStorage.clear();
});

/** What the browser does in this window when another one writes. */
const otherWindowWrote = (key: string, value: string) => {
  localStorage.setItem(key, value);
  window.dispatchEvent(new StorageEvent("storage", { key, newValue: value }));
};

test("a theme, density or language picked in the main window reaches a pop-up that is already open", () => {
  let reloads = 0;
  page.reload = () => void reloads++;
  applySkin("padrao");
  applyDensity("padrao");
  saveChoice("pt-BR");
  followChoices();

  otherWindowWrote("canto.skin", "dracula");
  expect(document.documentElement.dataset.skin).toBe("dracula");
  otherWindowWrote("canto.densidade", "compacta");
  expect(document.documentElement.dataset.density).toBe("compacta");
  expect(reloads).toBe(0);

  otherWindowWrote("canto.language", "en");
  expect(reloads).toBe(1);
});
