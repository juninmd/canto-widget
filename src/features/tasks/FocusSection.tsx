import { useId } from "react";
import { t } from "../../i18n";
import { SettingsSection } from "../settings/SettingsSection";
import { Row, RowGroup, SwitchRow } from "../settings/controls";
import { useFocusNudge } from "./focusNudge";
import { BLOCK_CHOICES, BREAK_CHOICES, useCycleConfig } from "./focusCycle";

export default function FocusSection() {
  const [nudge, setNudge] = useFocusNudge();
  const [cycle, setCycle] = useCycleConfig();
  const blockId = useId();
  const breakId = useId();

  return (
    <SettingsSection title={t("focus.settingsTitle")}>
      <RowGroup>
        <SwitchRow
          checked={nudge}
          onChange={setNudge}
          label={t("focus.settingsOverNudge")}
          hint={t("focus.settingsHint")}
        />
        <SwitchRow
          checked={cycle.on}
          onChange={(on) => setCycle({ on })}
          label={t("focus.cycle.setting")}
          hint={cycle.on ? t("focus.cycle.hint") : undefined}
        />
        {cycle.on && (
          <>
            <Row label={t("focus.cycle.block")} htmlFor={blockId}>
              <select
                id={blockId}
                className="canto-select"
                value={cycle.blockMin}
                onChange={(e) => setCycle({ blockMin: Number(e.target.value) })}
              >
                {BLOCK_CHOICES.map((m) => (
                  <option key={m} value={m}>
                    {t("focus.minutes", { min: m })}
                  </option>
                ))}
              </select>
            </Row>
            <Row label={t("focus.cycle.break")} htmlFor={breakId}>
              <select
                id={breakId}
                className="canto-select"
                value={cycle.breakMin}
                onChange={(e) => setCycle({ breakMin: Number(e.target.value) })}
              >
                {BREAK_CHOICES.map((m) => (
                  <option key={m} value={m}>
                    {t("focus.minutes", { min: m })}
                  </option>
                ))}
              </select>
            </Row>
          </>
        )}
      </RowGroup>
    </SettingsSection>
  );
}
