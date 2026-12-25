import type { StripConfig } from "../../lib/api";
import { t } from "../../i18n";
import { Row, RowGroup, Segmented, SliderRow, SwitchRow } from "./controls";

export default function StripLookPage({ cfg, set }: { cfg: StripConfig; set: (patch: Partial<StripConfig>) => void }) {
  return (
    <div className="flex flex-col gap-2.5">
      <RowGroup>
        <Row label={t("settings.strip.mode")} hint={t("settings.strip.modeHint")}>
          <Segmented
            name="strip-mode"
            label={t("settings.strip.mode")}
            value={cfg.mode ?? "one"}
            onChange={(mode) => set({ mode })}
            options={[
              { value: "one", label: t("settings.strip.modeOne") },
              { value: "all", label: t("settings.strip.modeAll") },
            ]}
          />
        </Row>
      </RowGroup>
      <RowGroup>
        <Row label={t("settings.strip.density")}>
          <Segmented
            name="strip-density"
            label={t("settings.strip.density")}
            value={cfg.density}
            onChange={(density) => set({ density })}
            options={[
              { value: "compact", label: t("settings.strip.compact") },
              { value: "comfortable", label: t("settings.strip.comfortable") },
            ]}
          />
        </Row>
        <Row label={t("settings.strip.surface")}>
          <Segmented
            name="strip-surface"
            label={t("settings.strip.surface")}
            value={cfg.surface}
            onChange={(surface) => set({ surface })}
            options={[
              { value: "solid", label: t("settings.strip.surfaceSolid") },
              { value: "glass", label: t("settings.strip.surfaceGlass") },
              { value: "outline", label: t("settings.strip.surfaceOutline") },
            ]}
          />
        </Row>
        <SliderRow label={t("settings.strip.scale")} value={cfg.scale} min={80} max={140} step={10} unit="%" onChange={(scale) => set({ scale })} />
        <SliderRow label={t("settings.strip.opacity")} value={cfg.opacity} min={40} max={100} step={5} unit="%" onChange={(opacity) => set({ opacity })} />
      </RowGroup>
      <RowGroup>
        <SwitchRow checked={cfg.icons} onChange={(icons) => set({ icons })} label={t("settings.strip.icons")} />
        <SwitchRow checked={cfg.labels} onChange={(labels) => set({ labels })} label={t("settings.strip.labels")} />
        <SwitchRow checked={cfg.dividers} onChange={(dividers) => set({ dividers })} label={t("settings.strip.dividers")} />
      </RowGroup>
    </div>
  );
}
