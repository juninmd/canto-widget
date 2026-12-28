import type { Widget, WidgetItem } from "../../lib/api";
import { t } from "../../i18n";
import { contextOf, CONTEXTS, ITEM_IDS } from "../widgets/catalog";
import { ITEM_ICONS } from "../widgets/widgetIcons";
import { Switch } from "./controls";
import { moveItem } from "./widgetsModel";

const ARROW = "canto-hit grid h-6 w-6 place-items-center rounded-md text-muted hover:bg-hover hover:text-fg disabled:opacity-30";

/** The widget's own order first, then what is off in its subject; the other subjects stay folded. */
export default function WidgetItems({ widget, onChange }: { widget: Widget; onChange: (items: WidgetItem[]) => void }) {
  const { items } = widget;
  const own = CONTEXTS[widget.context].items.filter((i) => !items.includes(i));
  const others = ITEM_IDS.filter((i) => !items.includes(i) && !own.includes(i));
  const line = (item: WidgetItem) => {
    const at = items.indexOf(item);
    const on = at >= 0;
    const name = t(`widgets.item.${item}`);
    return (
      <li key={item} className="flex min-h-[38px] items-center gap-2 px-3">
        <label className="flex min-w-0 flex-1 cursor-pointer items-center gap-2.5 text-xs">
          <span className={on ? "" : "opacity-45"} style={{ color: CONTEXTS[contextOf(item)].tint }}>
            {ITEM_ICONS[item]}
          </span>
          <span className={`min-w-0 flex-1 truncate ${on ? "font-medium text-fg" : "text-muted"}`}>{name}</span>
          <Switch checked={on} label={name} onChange={(next) => onChange(next ? [...items, item] : items.filter((i) => i !== item))} />
        </label>
        <span className="flex w-[52px] shrink-0 justify-end gap-0.5">
          {on && items.length > 1 && (
            <>
              <button type="button" aria-label={t("settings.strip.up", { item: name })} disabled={at === 0} onClick={() => onChange(moveItem(items, item, -1))} className={ARROW}>
                ↑
              </button>
              <button type="button" aria-label={t("settings.strip.down", { item: name })} disabled={at === items.length - 1} onClick={() => onChange(moveItem(items, item, 1))} className={ARROW}>
                ↓
              </button>
            </>
          )}
        </span>
      </li>
    );
  };
  const LIST = "flex flex-col divide-y divide-edge/80 overflow-hidden rounded-xl border border-edge bg-ink/40";
  return (
    <div className="flex flex-col gap-2">
      <h4 className="text-xs font-semibold text-fg">{t("settings.widgets.items")}</h4>
      <ul className={LIST}>{[...items, ...own].map(line)}</ul>
      <details className="flex flex-col gap-2">
        <summary className="cursor-pointer py-1 text-xs text-muted hover:text-fg">{t("settings.widgets.others")}</summary>
        <ul className={LIST}>{others.map(line)}</ul>
      </details>
    </div>
  );
}
