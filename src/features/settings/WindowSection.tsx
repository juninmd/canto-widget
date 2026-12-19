import { useEffect, useState } from "react";
import { api } from "../../lib/api";
import { useSectionError } from "./useSectionError";
import { t } from "../../i18n";
import { SettingsSection } from "./SettingsSection";
import { RowGroup, SwitchRow } from "./controls";

export default function WindowSection({ onError }: { onError: (m: string) => void }) {
  const [onTop, setOnTop] = useState(true);
  const [moved, setMoved] = useState(false);
  const { error, fail, clear } = useSectionError(onError);

  async function reload() {
    try {
      const cfg = await api.windowConfig();
      if (!cfg) return;
      setOnTop(cfg.always_on_top);
      setMoved(!!cfg.position || !!cfg.size);
    } catch (e) {
      fail(e);
    }
  }

  useEffect(() => {
    void reload();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function act(fn: () => Promise<unknown>) {
    clear();
    try {
      await fn();
    } catch (e) {
      fail(e);
    } finally {
      await reload();
    }
  }

  return (
    <SettingsSection title={t("settings.window.title")} error={error}>
      <RowGroup>
        <SwitchRow
          checked={onTop}
          onChange={(next) => void act(() => api.windowSetAlwaysOnTop(next))}
          label={t("settings.window.alwaysOnTop")}
          hint={t("settings.window.hint")}
        />
      </RowGroup>
      {moved && (
        <button
          type="button"
          onClick={() => void act(api.windowReset)}
          className="canto-hit min-h-7 self-start rounded-lg border border-edge bg-panel px-3 py-1.5 text-xs font-medium text-fg transition-colors hover:border-line hover:bg-hover"
        >
          {t("settings.window.reset")}
        </button>
      )}
    </SettingsSection>
  );
}
