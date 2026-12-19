import { useEffect, useState } from "react";
import { t } from "../../i18n";
import { api } from "../../lib/api";
import { useSectionError } from "../settings/useSectionError";
import { useToast } from "../../lib/toast";
import { SettingsSection } from "../settings/SettingsSection";
import { RowGroup, SwitchRow } from "../settings/controls";

export default function ActivitySection({ onError }: { onError: (m: string) => void }) {
  const [enabled, setEnabled] = useState<boolean | null>(null);
  const notify = useToast();
  const { error, fail, clear } = useSectionError(onError);

  const load = () =>
    api
      .activityStatus()
      .then((s) => setEnabled(s.enabled))
      .catch(fail);

  useEffect(() => {
    void load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function toggle(next: boolean) {
    clear();
    try {
      await api.activitySetEnabled(next);
      setEnabled(next);
    } catch (e) {
      fail(e);
      await load();
    }
  }

  async function wipe() {
    clear();
    try {
      await api.activityClear();
      notify({ message: t("activity.cleared") });
    } catch (e) {
      fail(e);
    }
  }

  return (
    <SettingsSection title={t("activity.settingsTitle")} error={error}>
      <RowGroup>
        <SwitchRow
          checked={enabled === true}
          disabled={enabled === null}
          onChange={(next) => void toggle(next)}
          label={t("activity.settingsToggle")}
          hint={t("activity.settingsHint")}
        />
      </RowGroup>
      <button
        type="button"
        onClick={() => void wipe()}
        className="canto-hit min-h-7 self-start rounded-lg border border-edge bg-ink/40 px-2.5 text-xs text-muted transition-colors hover:border-danger/60 hover:bg-danger/10 hover:text-danger active:bg-active"
      >
        {t("activity.clear")}
      </button>
    </SettingsSection>
  );
}
