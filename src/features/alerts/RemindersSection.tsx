import { useId } from "react";
import { LEAD_OPTIONS, type LeadMinutes } from "./reminderLead";
import { t } from "../../i18n";
import { SettingsSection } from "../settings/SettingsSection";
import { Row, RowGroup } from "../settings/controls";

type Props = { lead: LeadMinutes; onChange: (lead: LeadMinutes) => void };

const LABEL = (m: number) => (m === 0 ? t("settings.reminders.onTime") : t("settings.reminders.before", { min: m }));

export default function RemindersSection({ lead, onChange }: Props) {
  const selectId = useId();
  return (
    <SettingsSection title={t("settings.reminders.title")}>
      <RowGroup>
        <Row label={t("settings.reminders.lead")} htmlFor={selectId}>
          <select
            id={selectId}
            value={lead}
            onChange={(e) => onChange(Number(e.target.value) as LeadMinutes)}
            className="canto-select"
          >
            {LEAD_OPTIONS.map((m) => (
              <option key={m} value={m}>
                {LABEL(m)}
              </option>
            ))}
          </select>
        </Row>
      </RowGroup>
    </SettingsSection>
  );
}
