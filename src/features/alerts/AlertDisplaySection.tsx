import { useState } from "react";
import { ALERT_STYLES, ARRIVES_OPEN, AUTO_CLOSE_CHOICES, AVATAR_SIDES, saveDisplay, secondsLabel, useAlertDisplay, type AlertDisplay, type AlertStyle } from "./alertPrefs";
import { api, errText } from "../../lib/api";
import { useStripConfig } from "../strip/useStripConfig";
import { SettingsSection } from "../settings/SettingsSection";
import { Row, RowGroup, SwitchRow } from "../settings/controls";
import { t } from "../../i18n";

const BTN = "canto-hit min-h-7 rounded-lg border px-2.5 text-xs transition-colors";
const on = (active: boolean) =>
  active ? "border-accent bg-accent/12 font-medium text-fg" : "border-edge bg-panel/60 text-muted hover:border-line hover:bg-hover hover:text-fg";

function Choice({ active, title, hint, onPick }: { active: boolean; title: string; hint: string; onPick: () => void }) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={active}
      onClick={onPick}
      className={`canto-hit grid content-start gap-0.5 rounded-xl border p-2.5 text-left transition-colors ${
        active ? "border-accent bg-accent/10" : "border-edge bg-ink/40 hover:border-line hover:bg-hover/60"
      }`}
    >
      <b className="text-xs font-semibold text-fg">{title}</b>
      <span className="text-[11px] leading-snug text-faint">{hint}</span>
    </button>
  );
}

/** How an alert shows, which ones arrive open, how the full card piles up, and the auto-close timer. */
export default function AlertDisplaySection() {
  const d = useAlertDisplay();
  const set = (patch: Partial<AlertDisplay>) => saveDisplay({ ...d, ...patch });
  const strip = useStripConfig();
  const [error, setError] = useState("");
  const full = d.style === "card";

  // The pill is told first: if that fails, the choice stays where alerts do show.
  async function pick(style: AlertStyle) {
    setError("");
    try {
      const cfg = await api.stripConfigGet();
      if (cfg && !!cfg.alerts !== (style === "pill")) await api.stripConfigSet({ ...cfg, alerts: style === "pill" });
      set({ style });
    } catch (e) {
      setError(errText(e));
    }
  }
  const turnPillOn = () => void (strip && api.stripConfigSet({ ...strip, enabled: true, alerts: true }).catch((e) => setError(errText(e))));

  return (
    <SettingsSection id="alert-display-title" title={t("settings.alertDisplay.title")} error={error}>
      <p className="text-[11px] leading-snug text-faint">{t("settings.alertDisplay.hint")}</p>
      <div role="radiogroup" aria-label={t("settings.alertDisplay.style")} className="grid gap-2 sm:grid-cols-2">
        {ALERT_STYLES.map((style) => {
          const key = style === "card" ? "full" : style;
          return <Choice key={style} active={d.style === style} title={t(`settings.alertDisplay.${key}`)} hint={t(`settings.alertDisplay.${key}.hint`)} onPick={() => void pick(style)} />;
        })}
      </div>
      {d.style === "pill" && strip && !strip.enabled && (
        <p role="note" className="flex flex-wrap items-center gap-2 text-[11px] leading-snug text-warn">
          <span className="min-w-0 flex-1">{t("settings.alertDisplay.pillOff")}</span>
          <button type="button" onClick={turnPillOn} className={`${BTN} ${on(false)}`}>
            {t("settings.alertDisplay.pillOn")}
          </button>
        </p>
      )}
      {full && (
        <div role="radiogroup" aria-label={t("settings.alertDisplay.mode")} className="grid gap-2 sm:grid-cols-2">
          {(["card", "stack"] as const).map((mode) => (
            <Choice key={mode} active={d.mode === mode} title={t(`settings.alertDisplay.${mode}`)} hint={t(`settings.alertDisplay.${mode}.hint`)} onPick={() => set({ mode })} />
          ))}
        </div>
      )}
      <RowGroup>
        {full ? (
          <Row label={t("settings.alertDisplay.layout")}>
            <div role="radiogroup" aria-label={t("settings.alertDisplay.layout")} className="flex flex-wrap items-center gap-1.5">
              {(["h", "v"] as const).map((layout) => (
                <button key={layout} type="button" role="radio" aria-checked={d.layout === layout} onClick={() => set({ layout })} className={`${BTN} ${on(d.layout === layout)}`}>
                  {t(`settings.alertDisplay.${layout}`)}
                </button>
              ))}
            </div>
          </Row>
        ) : (
          <div className="grid gap-1.5 px-3 py-2">
            <span className="text-xs font-medium text-fg">{t("settings.alertDisplay.arrive")}</span>
            <div role="radiogroup" aria-label={t("settings.alertDisplay.arrive")} className="flex flex-wrap items-center gap-1.5">
              {ARRIVES_OPEN.map((arrive) => (
                <button key={arrive} type="button" role="radio" aria-checked={d.arrive === arrive} onClick={() => set({ arrive })} className={`${BTN} ${on(d.arrive === arrive)}`}>
                  {t(`settings.alertDisplay.arrive.${arrive}`)}
                </button>
              ))}
            </div>
          </div>
        )}
        <Row label={t("settings.alertDisplay.avatar")}>
          <div role="radiogroup" aria-label={t("settings.alertDisplay.avatar")} className="flex flex-wrap items-center gap-1.5">
            {AVATAR_SIDES.map((avatar) => (
              <button key={avatar} type="button" role="radio" aria-checked={d.avatar === avatar} onClick={() => set({ avatar })} className={`${BTN} ${on(d.avatar === avatar)}`}>
                {t(`settings.alertDisplay.avatar.${avatar}`)}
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
