import { useEffect, useId, useRef, useState } from "react";
import { api, type BirthdayAlerts } from "../../lib/api";
import { useSectionError } from "./useSectionError";
import { t } from "../../i18n";
import { SettingsSection } from "./SettingsSection";
import { Row, RowGroup, SwitchRow } from "./controls";

const MORNING = [6, 7, 8, 9, 10, 11, 12];
const EVENING = [16, 17, 18, 19, 20, 21, 22];

type HourProps = { label: string; value: number; options: number[]; disabled: boolean; onChange: (hour: number) => void };

function HourRow({ label, value, options, disabled, onChange }: HourProps) {
  const id = useId();
  const hours = options.includes(value) ? options : [...options, value].sort((a, b) => a - b);
  return (
    <Row label={label} htmlFor={id}>
      <select id={id} value={value} disabled={disabled} onChange={(e) => onChange(Number(e.target.value))} className="canto-select">
        {hours.map((h) => (
          <option key={h} value={h}>
            {t("settings.digest.hourOption", { h })}
          </option>
        ))}
      </select>
    </Row>
  );
}

/** Birthday alerts: today's in the morning and tomorrow's at the end of the day, each with its switch and hour. */
export default function BirthdaySection({ onError }: { onError: (m: string) => void }) {
  const [cfg, setCfg] = useState<BirthdayAlerts | null>(null);
  // Updated before each save, so a change made while a save is in flight builds on it.
  const latest = useRef<BirthdayAlerts | null>(null);
  const inFlight = useRef(0);
  const { error, fail, clear } = useSectionError(onError);

  const show = (next: BirthdayAlerts) => {
    latest.current = next;
    setCfg(next);
  };
  const load = () => api.birthdayAlertsGet().then(show, fail);

  useEffect(() => {
    void load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function change(patch: Partial<BirthdayAlerts>) {
    if (!latest.current) return;
    const next = { ...latest.current, ...patch };
    show(next);
    clear();
    inFlight.current += 1;
    try {
      const saved = await api.birthdayAlertsSet(next);
      // Only the last in-flight reply writes back; an older one must not overwrite a newer edit.
      if (--inFlight.current === 0) show(saved);
    } catch (e) {
      fail(e);
      if (--inFlight.current === 0) await load();
    }
  }

  return (
    <SettingsSection title={t("settings.birthday.title")} error={error}>
      <RowGroup>
        <SwitchRow checked={cfg?.today ?? false} disabled={!cfg} onChange={(today) => void change({ today })} label={t("settings.birthday.today")} />
        <HourRow label={t("settings.birthday.todayAt")} value={cfg?.today_hour ?? 9} options={MORNING} disabled={!cfg?.today} onChange={(today_hour) => void change({ today_hour })} />
        <SwitchRow checked={cfg?.eve ?? false} disabled={!cfg} onChange={(eve) => void change({ eve })} label={t("settings.birthday.eve")} />
        <HourRow label={t("settings.birthday.eveAt")} value={cfg?.eve_hour ?? 18} options={EVENING} disabled={!cfg?.eve} onChange={(eve_hour) => void change({ eve_hour })} />
      </RowGroup>
      <p className="text-[11px] leading-snug text-faint">{t("settings.birthday.hint")}</p>
    </SettingsSection>
  );
}
