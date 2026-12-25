import { LANGUAGE } from "../i18n";
import { loadChoice, resolveLanguage } from "../i18n/language";
import { applyDensity, loadDensity } from "./density";
import { repaintSeed, SEED_KEY } from "./glass/apply";
import { applySkin, loadSkin } from "./theme";

/** Swapped in tests: the page can't reload under bun. */
export const page = { reload: () => location.reload() };

/**
 * The pop-up, strip and capture windows stay open (hidden) for the app's whole life, so a theme, density or language
 * picked in the main window has to reach them. `storage` fires only in the other windows, never in the one that wrote.
 */
export function followChoices(): void {
  const shown = { skin: loadSkin(), density: loadDensity() };
  window.addEventListener("storage", (e) => {
    if (e.key === SEED_KEY) repaintSeed();
    const skin = loadSkin();
    if (skin !== shown.skin) applySkin((shown.skin = skin));
    const density = loadDensity();
    if (density !== shown.density) applyDensity((shown.density = density));
    // Labels are computed while the modules load, so a new language needs a new page.
    if (resolveLanguage(loadChoice(), navigator.languages) !== LANGUAGE) page.reload();
  });
}
