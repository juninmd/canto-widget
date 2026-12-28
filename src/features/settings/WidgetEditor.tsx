import { useEffect, useState } from "react";
import { ChevronIcon } from "../../components/Icons";
import type { Widget } from "../../lib/api";
import { t } from "../../i18n";
import { nameOf } from "../widgets/catalog";
import { Row, RowGroup, Segmented, SliderRow, SwitchRow } from "./controls";
import WidgetItems from "./WidgetItems";
import WidgetPlace from "./WidgetPlace";
import { NAME_MAX } from "./widgetsModel";

const BUTTON = "canto-hit flex-1 rounded-lg border border-edge bg-ink/60 px-3 py-1.5 text-xs font-medium text-muted hover:border-accent hover:text-fg disabled:opacity-40";

type Props = {
  widget: Widget;
  widgets: Widget[];
  monitors: string[];
  home: string | null;
  full: boolean;
  onChange: (patch: Partial<Widget>) => void;
  onBack: () => void;
  onDuplicate: () => void;
  onRemove: () => void;
};

export default function WidgetEditor({ widget: w, widgets, monitors, home, full, onChange, onBack, onDuplicate, onRemove }: Props) {
  // Saved on the way out, not on each letter: every save reaches the window and the disk.
  const [name, setName] = useState(nameOf(w));
  useEffect(() => setName(nameOf(w)), [w]);
  const rename = () => {
    const next = name.trim();
    if (next !== nameOf(w)) onChange({ name: next });
    else setName(nameOf(w));
  };

  return (
    <div className="flex flex-col gap-3">
      <button type="button" onClick={onBack} className="canto-hit flex items-center gap-1 self-start rounded-md text-xs text-muted hover:text-fg">
        <ChevronIcon dir="left" /> {t("settings.widgets.back")}
      </button>
      <RowGroup>
        <Row label={t("settings.widgets.name")} htmlFor="widget-name">
          <input
            id="widget-name"
            value={name}
            maxLength={NAME_MAX}
            onChange={(e) => setName(e.target.value)}
            onBlur={rename}
            onKeyDown={(e) => e.key === "Enter" && rename()}
            className="w-44 rounded-lg border border-line bg-ink px-2 py-1 text-xs text-fg outline-none focus:border-accent"
          />
        </Row>
        <SwitchRow checked={w.top} onChange={(top) => onChange({ top })} label={t("widgets.onTop")} hint={t(w.top ? "settings.widgets.topHint" : "settings.widgets.behindHint")} />
        <SwitchRow checked={w.hide_fullscreen} onChange={(hide_fullscreen) => onChange({ hide_fullscreen })} label={t("settings.widgets.fullscreen")} />
        <SwitchRow checked={w.locked} onChange={(locked) => onChange({ locked })} label={t("settings.widgets.lock")} />
      </RowGroup>
      <WidgetPlace widget={w} widgets={widgets} monitors={monitors} home={home} onChange={onChange} />
      <RowGroup>
        <Row label={t("settings.widgets.format")}>
          <Segmented
            name="widget-format"
            label={t("settings.widgets.format")}
            value={w.format}
            onChange={(format) => onChange({ format })}
            options={[
              { value: "pill", label: t("settings.widgets.pill") },
              { value: "card", label: t("settings.widgets.card") },
            ]}
          />
        </Row>
        {w.format === "pill" && <SwitchRow checked={w.hover} onChange={(hover) => onChange({ hover })} label={t("settings.widgets.hover")} hint={t("settings.widgets.hoverHint")} />}
        <SliderRow label={t("settings.widgets.scale")} value={w.scale} min={80} max={140} step={5} unit="%" onChange={(scale) => onChange({ scale })} />
        <SliderRow label={t("settings.widgets.opacity")} value={w.opacity} min={40} max={100} step={5} unit="%" onChange={(opacity) => onChange({ opacity })} />
      </RowGroup>
      <WidgetItems widget={w} onChange={(items) => onChange({ items })} />
      <div className="flex gap-2">
        <button type="button" disabled={full} onClick={onDuplicate} className={BUTTON}>
          {t("settings.widgets.duplicate")}
        </button>
        <button type="button" onClick={onRemove} className={BUTTON}>
          {t("settings.widgets.remove")}
        </button>
      </div>
    </div>
  );
}
