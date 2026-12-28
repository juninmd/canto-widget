import { PinIcon } from "../../components/Icons";
import type { Widget } from "../../lib/api";
import { t } from "../../i18n";
import { CONTEXTS, nameOf } from "../widgets/catalog";
import { CONTEXT_ICONS } from "../widgets/widgetIcons";
import { Switch } from "./controls";

type Props = { widgets: Widget[]; onOpen: (id: string) => void; onChange: (w: Widget) => void };

export default function WidgetList({ widgets, onOpen, onChange }: Props) {
  return (
    <ul className="flex flex-col divide-y divide-edge/80 overflow-hidden rounded-xl border border-edge bg-ink/40">
      {widgets.map((w) => {
        const name = nameOf(w);
        const where = w.monitor ?? t("settings.widgets.mainMonitor");
        return (
          <li key={w.id} className="flex min-h-[44px] items-center gap-2 px-3">
            <span className={w.on ? "" : "opacity-40"} style={{ color: CONTEXTS[w.context].tint }}>
              {CONTEXT_ICONS[w.context]}
            </span>
            <button type="button" onClick={() => onOpen(w.id)} aria-label={t("widgets.customize", { name })} className="min-w-0 flex-1 py-1.5 text-left">
              <span className={`block truncate text-xs font-medium ${w.on ? "text-fg" : "text-muted"}`}>{name}</span>
              <span className="block truncate text-[11px] text-faint">
                {t(`settings.widgets.${w.format}`)} · {where}
              </span>
            </button>
            <button
              type="button"
              aria-pressed={w.top}
              aria-label={t("settings.widgets.pinOf", { name })}
              title={t(w.top ? "widgets.isOnTop" : "widgets.isBehind")}
              onClick={() => onChange({ ...w, top: !w.top })}
              className={`canto-hit grid h-7 w-7 place-items-center rounded-md hover:bg-hover ${w.top ? "text-accent" : "text-faint"}`}
            >
              <PinIcon filled={w.top} />
            </button>
            <Switch checked={w.on} label={t("settings.widgets.showOf", { name })} onChange={(on) => onChange({ ...w, on })} />
          </li>
        );
      })}
    </ul>
  );
}
