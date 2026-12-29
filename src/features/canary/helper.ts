import type { HelperConfig, StripConfig } from "../../lib/api";
import { t } from "../../i18n";
import { useStripConfig } from "../strip/useStripConfig";

/** Same defaults as Rust, for a backend that answers without the newer keys. */
export const HELPER: HelperConfig = {
  name: "Tori", voice: "line", next: true, drop: true, pause: true, rain: true, birthday: true, close: true, ci: true, day_end: 18,
};

export const helperOf = (cfg: Pick<StripConfig, "helper"> | null | undefined): HelperConfig => ({ ...HELPER, ...cfg?.helper });

/** The bird's name for the screens of the app; `null` with it switched off, or while that is not known yet. */
export function useMascot(): string | null {
  const cfg = useStripConfig();
  if (cfg === undefined || cfg?.canary === false) return null;
  return helperOf(cfg).name || t("strip.tip.name");
}
