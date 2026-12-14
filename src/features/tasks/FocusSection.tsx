import { t } from "../../i18n";
import { SettingsSection } from "../settings/SettingsSection";
import { useFocusNudge } from "./focusNudge";
import { BLOCK_CHOICES, BREAK_CHOICES, useCycleConfig } from "./focusCycle";

export default function FocusSection() {
  const [nudge, setNudge] = useFocusNudge();
  const [cycle, setCycle] = useCycleConfig();
  const pick = "canto-hit min-h-7 rounded-lg border border-edge bg-ink px-2 text-xs text-fg";
  return (
    <SettingsSection title={t("focus.settingsTitle")}>
      <label className="flex min-h-[24px] items-center gap-2 text-xs text-muted">
        <input type="checkbox" checked={nudge} onChange={(e) => setNudge(e.target.checked)} className="canto-box" />
        {t("focus.settingsOverNudge")}
      </label>
      <label className="flex min-h-[24px] items-center gap-2 text-xs text-muted">
        <input type="checkbox" checked={cycle.on} onChange={(e) => setCycle({ on: e.target.checked })} className="canto-box" />
        {t("focus.cycle.setting")}
      </label>
      {cycle.on && (
        <div className="flex flex-wrap items-center gap-3 text-xs text-muted">
          <label className="flex items-center gap-1.5">
            {t("focus.cycle.block")}
            <select className={pick} value={cycle.blockMin} onChange={(e) => setCycle({ blockMin: Number(e.target.value) })}>
              {BLOCK_CHOICES.map((m) => <option key={m} value={m}>{t("focus.minutes", { min: m })}</option>)}
            </select>
          </label>
          <label className="flex items-center gap-1.5">
            {t("focus.cycle.break")}
            <select className={pick} value={cycle.breakMin} onChange={(e) => setCycle({ breakMin: Number(e.target.value) })}>
              {BREAK_CHOICES.map((m) => <option key={m} value={m}>{t("focus.minutes", { min: m })}</option>)}
            </select>
          </label>
        </div>
      )}
      <p className="text-[11px] text-faint">{t("focus.settingsHint")}</p>
      {cycle.on && <p className="text-[11px] text-faint">{t("focus.cycle.hint")}</p>}
    </SettingsSection>
  );
}
