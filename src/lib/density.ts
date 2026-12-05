import { t } from "../i18n";
export type DensityId = "compacta" | "padrao" | "confortavel";

export const DENSITIES: { id: DensityId; name: string }[] = [
  { id: "compacta", name: t("settings.density.compact") },
  { id: "padrao", name: t("settings.density.default") },
  { id: "confortavel", name: t("settings.density.comfortable") },
];

const KEY = "canto.densidade";

export function loadDensity(): DensityId {
  let saved: string | null = null;
  try {
    saved = localStorage.getItem(KEY);
  } catch {
    // Blocked storage: read as nothing saved so the default applies.
  }
  return DENSITIES.some((d) => d.id === saved) ? (saved as DensityId) : "padrao";
}

/** Everything in the UI is Tailwind's default rem units, so scaling the root font-size zooms the
 * whole widget (text and spacing together) without touching a single class. */
export function applyDensity(density: DensityId): void {
  document.documentElement.dataset.density = density;
  try {
    localStorage.setItem(KEY, density);
  } catch {
    // Blocked or full storage: the choice applies now and is just not remembered.
  }
}
