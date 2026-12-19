import { useEffect, useId, useRef, useState } from "react";
import { api, type MorningDigest } from "../../lib/api";
import { useSectionError } from "./useSectionError";
import { t } from "../../i18n";
import { SettingsSection } from "./SettingsSection";
import { Row, RowGroup, SwitchRow } from "./controls";
import { DAY_BRIEF_LOCAL } from "../brief/briefEvents";

const HOURS = [6, 7, 8, 9, 10, 11, 12];

/** The morning summary: a switch, the hour it starts at and whether weekends are skipped. */
export default function DigestSection({ onError }: { onError: (m: string) => void }) {
  const [cfg, setCfg] = useState<MorningDigest | null>(null);
  // Updated before each save, so a change made while a save is in flight builds on it.
  const latest = useRef<MorningDigest | null>(null);
  const inFlight = useRef(0);
  const { error, fail, clear } = useSectionError(onError);
  const hourId = useId();

  const show = (next: MorningDigest) => {
    latest.current = next;
    setCfg(next);
  };
  const load = () => api.morningDigestGet().then(show, fail);

  useEffect(() => {
    void load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function change(patch: Partial<MorningDigest>) {
    if (!latest.current) return;
    const next = { ...latest.current, ...patch };
    latest.current = next;
    setCfg(next);
    clear();
    inFlight.current += 1;
    try {
      const saved = await api.morningDigestSet(next);
      // Only the last in-flight reply writes back; an older one must not overwrite a newer edit.
      if (--inFlight.current === 0) show(saved);
    } catch (e) {
      fail(e);
      if (--inFlight.current === 0) await load();
    }
  }

  const hours = cfg && !HOURS.includes(cfg.hour) ? [...HOURS, cfg.hour].sort((a, b) => a - b) : HOURS;
  return (
    <SettingsSection title={t("settings.digest.title")} error={error}>
      <RowGroup>
        <SwitchRow
          checked={cfg?.enabled ?? false}
          disabled={!cfg}
          onChange={(enabled) => void change({ enabled })}
          label={t("settings.digest.enabled")}
        />
        <Row label={t("settings.digest.at")} htmlFor={hourId}>
          <select
            id={hourId}
            value={cfg?.hour ?? 9}
            disabled={!cfg?.enabled}
            onChange={(e) => void change({ hour: Number(e.target.value) })}
            className="canto-select"
          >
            {hours.map((h) => (
              <option key={h} value={h}>
                {t("settings.digest.hourOption", { h })}
              </option>
            ))}
          </select>
        </Row>
        <SwitchRow
          checked={cfg?.weekdays_only ?? true}
          disabled={!cfg?.enabled}
          onChange={(weekdays_only) => void change({ weekdays_only })}
          label={t("settings.digest.weekdays")}
        />
      </RowGroup>
      <p className="text-[11px] leading-snug text-faint">{t("settings.digest.hint")}</p>
      <button
        type="button"
        onClick={() => window.dispatchEvent(new Event(DAY_BRIEF_LOCAL))}
        className="canto-hit self-start rounded-lg border border-edge bg-ink/40 px-2.5 py-1 text-xs font-medium text-accent-text transition-colors hover:border-accent/60 hover:bg-accent/10"
      >
        {t("brief.preview")}
      </button>
    </SettingsSection>
  );
}
