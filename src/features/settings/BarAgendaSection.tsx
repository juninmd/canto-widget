import { useEffect, useId, useState } from "react";
import { api, type BarAgendaConfig } from "../../lib/api";
import { useSectionError } from "./useSectionError";
import { t } from "../../i18n";
import { SettingsSection } from "./SettingsSection";
import { Row, RowGroup, SwitchRow } from "./controls";

/** Off by default: the next events in the OS bar (menu bar, tray label, or a strip over the Windows taskbar). */
export default function BarAgendaSection({ onError }: { onError: (m: string) => void }) {
  const [cfg, setCfg] = useState<BarAgendaConfig | null>(null);
  const [saving, setSaving] = useState(false);
  const countId = useId();
  const { error, fail, clear } = useSectionError(onError);

  const load = () => api.barAgendaGet().then(setCfg, fail);

  useEffect(() => {
    void load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Held while saving: a second change before Rust answers would race the first.
  async function save(next: BarAgendaConfig) {
    if (saving) return;
    setSaving(true);
    clear();
    try {
      setCfg(await api.barAgendaSet(next));
    } catch (e) {
      fail(e);
      await load();
    } finally {
      setSaving(false);
    }
  }

  return (
    <SettingsSection title={t("settings.barAgenda.title")} error={error}>
      <RowGroup>
        <SwitchRow
          checked={cfg?.enabled ?? false}
          disabled={!cfg || saving}
          onChange={(enabled) => cfg && void save({ ...cfg, enabled })}
          label={t("settings.barAgenda.label")}
          hint={t("settings.barAgenda.hint")}
        />
        {cfg?.enabled && (
          <Row label={t("settings.barAgenda.count")} htmlFor={countId}>
            <select
              id={countId}
              value={cfg.count}
              disabled={saving}
              onChange={(e) => void save({ ...cfg, count: Number(e.target.value) })}
              className="canto-select"
            >
              {[1, 2, 3].map((n) => (
                <option key={n} value={n}>
                  {n}
                </option>
              ))}
            </select>
          </Row>
        )}
      </RowGroup>
    </SettingsSection>
  );
}
