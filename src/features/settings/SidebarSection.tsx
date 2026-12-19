import { useEffect, useId, useState } from "react";
import { api } from "../../lib/api";
import { useSectionError } from "./useSectionError";
import { t } from "../../i18n";
import { SettingsSection } from "./SettingsSection";
import { Row, RowGroup, Segmented, SwitchRow } from "./controls";

type Side = "left" | "right";

export default function SidebarSection({ onError }: { onError: (m: string) => void }) {
  const [on, setOn] = useState(false);
  const [side, setSide] = useState<Side>("right");
  const [monitor, setMonitor] = useState<string | null>(null);
  const [monitors, setMonitors] = useState<string[]>([]);
  const monitorId = useId();
  const { error, fail, clear } = useSectionError(onError);

  async function reload() {
    try {
      const cfg = await api.windowConfig();
      if (!cfg) return;
      setOn(cfg.sidebar === true);
      setSide(cfg.sidebar_side === "left" ? "left" : "right");
      setMonitor(cfg.sidebar_monitor ?? null);
    } catch (e) {
      fail(e);
    }
  }

  useEffect(() => {
    void reload();
    api.stripMonitors().then((m) => setMonitors(m ?? []), () => {});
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
    <SettingsSection title={t("settings.sidebar.title")} error={error}>
      <RowGroup>
        <SwitchRow
          checked={on}
          onChange={(next) => void act(() => api.windowSidebarSet(next))}
          label={t("settings.window.sidebar")}
          hint={t("settings.window.sidebarHint")}
        />
        {on && (
          <>
            <Row label={t("settings.sidebar.side")}>
              <Segmented
                name="sidebar-side"
                label={t("settings.sidebar.side")}
                value={side}
                onChange={(v) => void act(() => api.windowSidebarTarget(v, monitor))}
                options={[
                  { value: "left", label: t("settings.sidebar.left") },
                  { value: "right", label: t("settings.sidebar.right") },
                ]}
              />
            </Row>
            {monitors.length > 1 && (
              <Row label={t("settings.sidebar.monitor")} htmlFor={monitorId}>
                <select
                  id={monitorId}
                  aria-label={t("settings.sidebar.monitor")}
                  value={monitor ?? ""}
                  onChange={(e) => void act(() => api.windowSidebarTarget(side, e.target.value || null))}
                  className="canto-select max-w-[180px]"
                >
                  <option value="">{t("settings.sidebar.monitorAuto")}</option>
                  {monitors.map((m) => (
                    <option key={m} value={m}>
                      {m}
                    </option>
                  ))}
                </select>
              </Row>
            )}
          </>
        )}
      </RowGroup>
    </SettingsSection>
  );
}
