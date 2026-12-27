import type { StripConfig } from "../../lib/api";
import { t } from "../../i18n";
import { Row, RowGroup, Segmented, SwitchRow } from "./controls";

/** When the pill opens and hides, how often it reads and what its cards show. */
export default function StripBehaviorPage({ cfg, set }: { cfg: StripConfig; set: (patch: Partial<StripConfig>) => void }) {
  return (
    <div className="flex flex-col gap-2.5">
      <RowGroup>
        <SwitchRow checked={cfg.hover} onChange={(hover) => set({ hover })} label={t("settings.strip.hover")} hint={t("settings.strip.hoverHint")} />
        <SwitchRow checked={cfg.hide_fullscreen} onChange={(hide_fullscreen) => set({ hide_fullscreen })} label={t("settings.strip.fullscreen")} hint={t("settings.strip.fullscreenHint")} />
        <Row label={t("settings.strip.refresh")} hint={t("settings.strip.refreshHint")}>
          <Segmented
            name="strip-refresh"
            label={t("settings.strip.refresh")}
            value={cfg.refresh}
            onChange={(refresh) => set({ refresh })}
            options={[1, 2, 5, 10].map((n) => ({ value: n, label: t("settings.strip.seconds", { n: String(n) }) }))}
          />
        </Row>
      </RowGroup>
      <RowGroup>
        <Row label={t("settings.strip.columns")}>
          <Segmented
            name="strip-columns"
            label={t("settings.strip.columns")}
            value={cfg.columns}
            onChange={(columns) => set({ columns })}
            options={[{ value: 1, label: "1" }, { value: 2, label: "2" }]}
          />
        </Row>
        <SwitchRow checked={cfg.charts} onChange={(charts) => set({ charts })} label={t("settings.strip.charts")} />
      </RowGroup>
    </div>
  );
}
