import { AUTO_CLOSE_CHOICES, saveDisplay, secondsLabel, useAlertDisplay, type AlertDisplay } from "./alertPrefs";
import { SettingsSection } from "../settings/SettingsSection";
import { Row, RowGroup, SwitchRow } from "../settings/controls";
import { t } from "../../i18n";

const BTN = "canto-hit min-h-7 rounded-lg border px-2.5 text-xs transition-colors";
const on = (active: boolean) =>
  active ? "border-accent bg-accent/12 font-medium text-fg" : "border-edge bg-panel/60 text-muted hover:border-line hover:bg-hover hover:text-fg";

/** How a pile of alerts looks in the pop-up: one card per PR or a capped stack, tabs sideways or down, and the auto-close timer. */
export default function AlertDisplaySection() {
  const d = useAlertDisplay();
  const set = (patch: Partial<AlertDisplay>) => saveDisplay({ ...d, ...patch });

  return (
    <SettingsSection id="alert-display-title" title={t("settings.alertDisplay.title")}>
      <p className="text-[11px] leading-snug text-faint">{t("settings.alertDisplay.hint")}</p>
      <div role="radiogroup" aria-label={t("settings.alertDisplay.mode")} className="grid gap-2 sm:grid-cols-2">
        {(["card", "stack"] as const).map((mode) => (
          <button
            key={mode}
            type="button"
            role="radio"
            aria-checked={d.mode === mode}
            onClick={() => set({ mode })}
            className={`canto-hit grid gap-0.5 rounded-xl border p-2.5 text-left transition-colors ${
              d.mode === mode ? "border-accent bg-accent/10" : "border-edge bg-ink/40 hover:border-line hover:bg-hover/60"
            }`}
          >
            <b className="text-xs font-semibold text-fg">{t(`settings.alertDisplay.${mode}`)}</b>
            <span className="text-[11px] leading-snug text-faint">{t(`settings.alertDisplay.${mode}.hint`)}</span>
          </button>
        ))}
      </div>
      <RowGroup>
        <Row label={t("settings.alertDisplay.layout")}>
          <div role="radiogroup" aria-label={t("settings.alertDisplay.layout")} className="flex flex-wrap items-center gap-1.5">
            {(["h", "v"] as const).map((layout) => (
              <button key={layout} type="button" role="radio" aria-checked={d.layout === layout} onClick={() => set({ layout })} className={`${BTN} ${on(d.layout === layout)}`}>
                {t(`settings.alertDisplay.${layout}`)}
              </button>
            ))}
          </div>
        </Row>
        <SwitchRow checked={d.autoClose} onChange={(autoClose) => set({ autoClose })} label={t("settings.alertDisplay.autoClose")} />
        <Row label={t("settings.alertDisplay.after")}>
          <div role="radiogroup" aria-label={t("settings.alertDisplay.after")} className="flex flex-wrap items-center gap-1">
            {AUTO_CLOSE_CHOICES.map((s) => (
              <button
                key={s}
                type="button"
                role="radio"
                disabled={!d.autoClose}
                aria-checked={d.seconds === s}
                onClick={() => set({ seconds: s })}
                className={`${BTN} font-mono disabled:opacity-40 ${on(d.seconds === s)}`}
              >
                {secondsLabel(s)}
              </button>
            ))}
          </div>
        </Row>
      </RowGroup>
    </SettingsSection>
  );
}
