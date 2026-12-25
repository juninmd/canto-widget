import { t } from "../i18n";
import { applySonidoTheme } from "./sonido";
import { paintSeed } from "./glass/apply";
export type SkinId = "padrao" | "hueco-mundo" | "dracula" | "glass" | "aurora" | "claro" | "grafite" | "sistema";
type SkinReal = Exclude<SkinId, "sistema">;

export const SKINS: { id: SkinId; name: string; sample: string }[] = [
  { id: "padrao", name: t("theme.skin.default"), sample: "#4ade80" },
  { id: "hueco-mundo", name: "Hueco Mundo", sample: "#e11d48" },
  { id: "dracula", name: t("theme.skin.dracula"), sample: "#bd93f9" },
  { id: "glass", name: t("theme.skin.glass"), sample: "#38a6ff" },
  { id: "aurora", name: t("theme.skin.aurora"), sample: "linear-gradient(135deg, #ff7ad9 50%, #5eead4 50%)" },
  { id: "claro", name: t("theme.skin.light"), sample: "#d8dee8" },
  { id: "grafite", name: t("theme.skin.graphite"), sample: "#121215" },
  { id: "sistema", name: t("theme.skin.system"), sample: "linear-gradient(135deg, #f3f5f8 50%, #101725 50%)" },
];

const KEY = "canto.skin";
const LIGHT_QUERY = "(prefers-color-scheme: light)";

export function loadSkin(): SkinId {
  let saved: string | null = null;
  try {
    saved = localStorage.getItem(KEY);
  } catch {
    // Blocked storage: read as nothing saved so the default applies.
  }
  return SKINS.some((s) => s.id === saved) ? (saved as SkinId) : "padrao";
}

/** "sistema" becomes the light skin or the dark default depending on the OS theme. */
export function resolveSkin(skin: SkinId, systemLight: boolean): SkinReal {
  if (skin !== "sistema") return skin;
  return systemLight ? "claro" : "padrao";
}

export function isSystemLight(): boolean {
  return typeof window !== "undefined" && !!window.matchMedia?.(LIGHT_QUERY).matches;
}

const SKIN_FADE_MS = 400;
const SKIN_EVENT = "canto:skin";

export function applySkin(skin: SkinId): void {
  const root = document.documentElement;
  const next = resolveSkin(skin, isSystemLight());
  // A switch while the widget is open crossfades the colors; the first paint at startup stays instant.
  if (root.dataset.skin && root.dataset.skin !== next) {
    root.dataset.skinFade = "";
    setTimeout(() => delete root.dataset.skinFade, SKIN_FADE_MS);
  }
  root.dataset.skin = next;
  const light = next === "glass" && isSystemLight();
  paintSeed(next === "glass" ? (light ? "light" : "dark") : null);
  applySonidoTheme(light ? "claro" : next);
  try {
    localStorage.setItem(KEY, skin);
  } catch {
    // Blocked or full storage: the skin applies now and is just not remembered.
  }
  if (typeof window !== "undefined") window.dispatchEvent(new Event(SKIN_EVENT));
}

/** Notifies pickers when another place (profiles, command palette, another window) changes the skin. */
export function subscribeSkin(onChange: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  const onStorage = (e: StorageEvent) => {
    if (e.key === KEY || e.key === null) onChange();
  };
  window.addEventListener(SKIN_EVENT, onChange);
  window.addEventListener("storage", onStorage);
  return () => {
    window.removeEventListener(SKIN_EVENT, onChange);
    window.removeEventListener("storage", onStorage);
  };
}

/** Whether the skin on screen is a light one, whichever way it was chosen. */
export const onLightSkin = () => document.documentElement.dataset.skin === "claro" || document.documentElement.dataset.tone === "light";

/** Glass has a light and a dark side, picked by the system like "sistema" is. */
export const followsSystem = (skin: SkinId) => skin === "sistema" || skin === "glass";

/** Reapplies when the system switches theme while the widget is open (e.g. dark mode at nightfall). */
export function followSystem(onChange: () => void): () => void {
  const mq = window.matchMedia?.(LIGHT_QUERY);
  mq?.addEventListener?.("change", onChange);
  return () => mq?.removeEventListener?.("change", onChange);
}
