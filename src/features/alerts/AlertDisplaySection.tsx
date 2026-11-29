import { useState } from "react";
import { AUTO_CLOSE_CHOICES, loadDisplay, saveDisplay, secondsLabel, type AlertDisplay } from "./alertPrefs";
import { SettingsSection } from "../settings/SettingsSection";
import { t } from "../../i18n";

const BTN = "min-h-7 rounded-lg border px-2.5 text-xs transition";
const on = (active: boolean) => (active ? "border-accent bg-accent/15 text-fg" : "border-edge text-muted hover:text-fg");

/** How a pile of alerts looks in the pop-up: one card per PR or a capped stack, tabs sideways or down, and the auto-close timer. */
export default function AlertDisplaySection() {
  const [d, setD] = useState<AlertDisplay>(loadDisplay);
  const set = (patch: Partial<AlertDisplay>) => {
    const next = { ...d, ...patch };
    setD(next);
    saveDisplay(next);
  };
  return (
    <SettingsSection id="alert-display-title" title={t("settings.alertDisplay.title")}>
      <p className="text-xs text-muted">{t("settings.alertDisplay.hint")}</p>
      <div role="radiogroup" aria-label={t("settings.alertDisplay.mode")} className="grid gap-1.5 sm:grid-cols-2">
        {(["card", "stack"] as const).map((mode) => (
          <button key={mode} type="button" role="radio" aria-checked={d.mode === mode} onClick={() => set({ mode })} className={`${BTN} grid gap-0.5 py-1.5 text-left ${on(d.mode === mode)}`}>
            <b className="font-semibold text-fg">{t(`settings.alertDisplay.${mode}`)}</b>
            <span className="text-[11px] text-muted">{t(`settings.alertDisplay.${mode}.hint`)}</span>
          </button>
        ))}
      </div>
      <div role="radiogroup" aria-label={t("settings.alertDisplay.layout")} className="flex flex-wrap items-center gap-1.5">
        <span className="text-xs text-muted">{t("settings.alertDisplay.layout")}</span>
        {(["h", "v"] as const).map((layout) => (
          <button key={layout} type="button" role="radio" aria-checked={d.layout === layout} onClick={() => set({ layout })} className={`${BTN} ${on(d.layout === layout)}`}>
            {t(`settings.alertDisplay.${layout}`)}
          </button>
        ))}
      </div>
      <label className="flex items-center gap-2 text-xs text-fg">
        <input type="checkbox" checked={d.autoClose} onChange={(e) => set({ autoClose: e.target.checked })} />
        {t("settings.alertDisplay.autoClose")}
      </label>
      <div role="radiogroup" aria-label={t("settings.alertDisplay.after")} className="flex flex-wrap items-center gap-1.5">
        <span className="text-xs text-muted">{t("settings.alertDisplay.after")}</span>
        {AUTO_CLOSE_CHOICES.map((s) => (
          <button key={s} type="button" role="radio" disabled={!d.autoClose} aria-checked={d.seconds === s} onClick={() => set({ seconds: s })} className={`${BTN} font-mono disabled:opacity-40 ${on(d.seconds === s)}`}>
            {secondsLabel(s)}
          </button>
        ))}
      </div>
    </SettingsSection>
  );
}
