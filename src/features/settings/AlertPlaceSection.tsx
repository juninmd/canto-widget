import { useEffect, useId, useState } from "react";
import { api } from "../../lib/api";
import { useSectionError } from "./useSectionError";
import { t } from "../../i18n";
import { SettingsSection } from "./SettingsSection";
import { Row, RowGroup, Segmented } from "./controls";

type Side = "left" | "right";

/** Which bottom corner and which monitor the alert pop-up rings on. */
export default function AlertPlaceSection({ onError }: { onError: (m: string) => void }) {
  const [side, setSide] = useState<Side>("right");
  const [monitor, setMonitor] = useState<string | null>(null);
  const [monitors, setMonitors] = useState<string[]>([]);
  const monitorId = useId();
  const { error, fail, clear } = useSectionError(onError);

  async function reload() {
    try {
      const cfg = await api.windowConfig();
      if (!cfg) return;
      setSide(cfg.alert_side === "left" ? "left" : "right");
      setMonitor(cfg.alert_monitor ?? null);
    } catch (e) {
      fail(e);
    }
  }

  useEffect(() => {
    void reload();
    api.stripMonitors().then((m) => setMonitors(m ?? []), () => {});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function act(nextSide: Side, nextMonitor: string | null) {
    clear();
    try {
      await api.alertPlacementSet(nextSide, nextMonitor);
    } catch (e) {
      fail(e);
    } finally {
      await reload();
    }
  }

  return (
    <SettingsSection title={t("settings.alertPlace.title")} error={error}>
      <RowGroup>
        <Row label={t("settings.alertPlace.side")} hint={t("settings.alertPlace.hint")}>
          <Segmented
            name="alert-side"
            label={t("settings.alertPlace.side")}
            value={side}
            onChange={(v) => void act(v, monitor)}
            options={[
              { value: "left", label: t("settings.alertPlace.left") },
              { value: "right", label: t("settings.alertPlace.right") },
            ]}
          />
        </Row>
        {monitors.length > 1 && (
          <Row label={t("settings.alertPlace.monitor")} htmlFor={monitorId}>
            <select
              id={monitorId}
              aria-label={t("settings.alertPlace.monitor")}
              value={monitor ?? ""}
              onChange={(e) => void act(side, e.target.value || null)}
              className="canto-select max-w-[180px]"
            >
              <option value="">{t("settings.alertPlace.monitorAuto")}</option>
              {monitors.map((m) => (
                <option key={m} value={m}>
                  {m}
                </option>
              ))}
            </select>
          </Row>
        )}
      </RowGroup>
    </SettingsSection>
  );
}
