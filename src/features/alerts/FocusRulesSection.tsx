import { useEffect, useRef, useState } from "react";
import { api, type FocusConfig } from "../../lib/api";
import { useSectionError } from "../settings/useSectionError";
import { t } from "../../i18n";
import { SettingsSection } from "../settings/SettingsSection";
import { RowGroup, SwitchRow } from "../settings/controls";
import { localOffsetMin, minutesToTime, timeToMinutes } from "./focusMode";

/** Focus mode: the schedule and the meeting rule that switch do-not-disturb on without a click. */
export default function FocusRulesSection({ onError }: { onError: (m: string) => void }) {
  const [cfg, setCfg] = useState<FocusConfig | null>(null);
  // Latest config including unsaved switches, so overlapping saves each carry all earlier changes.
  const latest = useRef<FocusConfig | null>(null);
  const inFlight = useRef(0);
  const { error, fail, clear } = useSectionError(onError);

  const apply = (c: FocusConfig) => {
    latest.current = c;
    setCfg(c);
  };
  const load = () => api.focusGet().then(apply, fail);

  useEffect(() => {
    void load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function change(patch: Partial<FocusConfig>) {
    if (!latest.current) return;
    clear();
    const next = { ...latest.current, ...patch, offset_min: localOffsetMin() };
    latest.current = next;
    inFlight.current += 1;
    try {
      const saved = await api.focusSet(next);
      if (--inFlight.current === 0) apply(saved);
    } catch (e) {
      fail(e);
      if (--inFlight.current === 0) await load();
    }
  }

  function pick(key: "start_min" | "end_min", value: string) {
    const minutes = timeToMinutes(value);
    if (minutes !== null) void change({ [key]: minutes });
  }

  const off = !cfg?.schedule;
  return (
    <SettingsSection title={t("settings.focusRules.title")} error={error}>
      <p className="text-[11px] leading-snug text-faint">{t("settings.focusRules.hint")}</p>
      <RowGroup>
        <SwitchRow
          checked={cfg?.schedule ?? false}
          disabled={!cfg}
          onChange={(schedule) => void change({ schedule })}
          label={t("settings.focusRules.schedule")}
        />
        <div className={`flex min-h-[40px] flex-wrap items-center gap-3 px-3 py-2 text-xs text-muted ${off ? "opacity-55" : ""}`}>
          <label className="flex items-center gap-1.5">
            <span>{t("settings.focusRules.from")}</span>
            <input
              type="time"
              value={minutesToTime(cfg?.start_min ?? 540)}
              disabled={off}
              onChange={(e) => pick("start_min", e.target.value)}
              className="canto-field !rounded-lg px-2 py-1 text-xs"
            />
          </label>
          <label className="flex items-center gap-1.5">
            <span>{t("settings.focusRules.to")}</span>
            <input
              type="time"
              value={minutesToTime(cfg?.end_min ?? 720)}
              disabled={off}
              onChange={(e) => pick("end_min", e.target.value)}
              className="canto-field !rounded-lg px-2 py-1 text-xs"
            />
          </label>
        </div>
        <SwitchRow
          checked={cfg?.weekdays_only ?? true}
          disabled={off}
          onChange={(weekdays_only) => void change({ weekdays_only })}
          label={t("settings.focusRules.weekdays")}
        />
        <SwitchRow
          checked={cfg?.in_meeting ?? false}
          disabled={!cfg}
          onChange={(in_meeting) => void change({ in_meeting })}
          label={t("settings.focusRules.meeting")}
        />
      </RowGroup>
    </SettingsSection>
  );
}
