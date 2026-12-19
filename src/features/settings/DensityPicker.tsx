import { useEffect, useState } from "react";
import { applyDensity, loadDensity, subscribeDensity, DENSITIES, type DensityId } from "../../lib/density";
import { t } from "../../i18n";
import { SettingsSection } from "./SettingsSection";

const SAMPLE_SIZE: Record<DensityId, string> = {
  compacta: "text-[10px]",
  padrao: "text-xs",
  confortavel: "text-sm",
};

/** Lives next to the skin picker: both are "how the widget looks", not vault state. */
export default function DensityPicker() {
  const [density, setDensity] = useState<DensityId>(loadDensity);

  useEffect(() => subscribeDensity(() => setDensity(loadDensity())), []);

  return (
    <SettingsSection id="density-title" title={t("settings.density.title")}>
      <div className="grid grid-cols-3 gap-1.5" role="radiogroup" aria-labelledby="density-title">
        {DENSITIES.map((d) => {
          const active = density === d.id;
          return (
            <button
              key={d.id}
              type="button"
              role="radio"
              aria-checked={active}
              onClick={() => {
                setDensity(d.id);
                applyDensity(d.id);
              }}
              className={`canto-hit flex min-h-9 items-center justify-center gap-1.5 rounded-xl border px-2 py-1.5 text-xs transition-colors ${
                active
                  ? "border-accent bg-accent/12 font-medium text-fg"
                  : "border-edge bg-ink/40 text-muted hover:border-line hover:bg-hover/60 hover:text-fg"
              }`}
            >
              <span aria-hidden="true" className={`font-semibold leading-none text-accent-text ${SAMPLE_SIZE[d.id]}`}>
                Aa
              </span>
              <span className="truncate">{d.name}</span>
            </button>
          );
        })}
      </div>
    </SettingsSection>
  );
}
