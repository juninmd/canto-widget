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

const DENSITY_EVENT = "canto:density";

/** Every type token in styles.css is in rem, so scaling the root font-size zooms the whole
 * widget (text and spacing together) while compact/comfortable keep the same proportions. */
export function applyDensity(density: DensityId): void {
  document.documentElement.dataset.density = density;
  try {
    localStorage.setItem(KEY, density);
  } catch {
    // Blocked or full storage: the choice applies now and is just not remembered.
  }
  if (typeof window !== "undefined") window.dispatchEvent(new Event(DENSITY_EVENT));
}

export function subscribeDensity(onChange: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  const onStorage = (e: StorageEvent) => {
    if (e.key === KEY || e.key === null) onChange();
  };
  window.addEventListener(DENSITY_EVENT, onChange);
  window.addEventListener("storage", onStorage);
  return () => {
    window.removeEventListener(DENSITY_EVENT, onChange);
    window.removeEventListener("storage", onStorage);
  };
}
