import { useRef, useState, type PointerEvent } from "react";
import type { Tab, TABS } from "../../shell/TabBar";
import TabIcon from "../../shell/TabIcon";
import { t } from "../../i18n";

type Props = {
  /** The visible tabs in their current order, Ajustes left out: it always closes the bar. */
  tabs: typeof TABS;
  onMove: (id: Tab, to: number) => void;
  onReset?: () => void;
};

const ARROW = "canto-hit grid size-6 shrink-0 place-items-center rounded-md text-faint hover:bg-hover hover:text-fg disabled:opacity-30 disabled:hover:bg-transparent";

/**
 * Drag by the handle, or use the arrows (also the keyboard and screen reader path). Pointer events instead of HTML5
 * drag and drop: Tauri's `dragDropEnabled` is off here, but WebKitGTK and touch screens still handle native drag badly.
 */
export default function TabOrderList({ tabs, onMove, onReset }: Props) {
  const rows = useRef<Record<string, HTMLLIElement | null>>({});
  const [dragging, setDragging] = useState<Tab | null>(null);

  function grab(e: PointerEvent<HTMLSpanElement>, id: Tab) {
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    setDragging(id);
  }

  function drag(e: PointerEvent<HTMLSpanElement>, id: Tab) {
    if (dragging !== id) return;
    const from = tabs.findIndex((tab) => tab.id === id);
    // The row the pointer is over, by vertical midpoints: works the same with short and tall rows.
    let to = 0;
    tabs.forEach((tab, i) => {
      const box = rows.current[tab.id]?.getBoundingClientRect();
      if (box && e.clientY > box.top + box.height / 2) to = i;
    });
    if (to !== from) onMove(id, to);
  }

  return (
    <div className="flex flex-col gap-1">
      <ol aria-label={t("settings.tabs.order")} className="flex flex-col gap-0.5 rounded-xl border border-edge bg-ink/40 p-1.5">
        {tabs.map((tab, i) => (
          <li
            key={tab.id}
            ref={(el) => {
              rows.current[tab.id] = el;
            }}
            data-dragging={dragging === tab.id || undefined}
            className="flex min-h-[30px] items-center gap-2 rounded-lg px-1.5 text-xs text-fg data-[dragging]:bg-hover data-[dragging]:shadow-lg"
          >
            <span
              aria-hidden="true"
              title={t("settings.tabs.drag")}
              onPointerDown={(e) => grab(e, tab.id)}
              onPointerMove={(e) => drag(e, tab.id)}
              onPointerUp={() => setDragging(null)}
              onPointerCancel={() => setDragging(null)}
              className="grid size-6 shrink-0 cursor-grab touch-none select-none place-items-center text-faint active:cursor-grabbing"
            >
              ⠿
            </span>
            <span className="text-muted">
              <TabIcon tab={tab.id} size={14} />
            </span>
            <span className="min-w-0 flex-1 truncate">{tab.label}</span>
            <span className="w-8 shrink-0 text-right text-[10.5px] text-faint">{i < 9 ? `Alt+${i + 1}` : ""}</span>
            <button
              type="button"
              onClick={() => onMove(tab.id, i - 1)}
              disabled={i === 0}
              aria-label={t("settings.tabs.moveUp", { tab: tab.label })}
              title={t("settings.tabs.moveUp", { tab: tab.label })}
              className={ARROW}
            >
              <span aria-hidden="true">↑</span>
            </button>
            <button
              type="button"
              onClick={() => onMove(tab.id, i + 1)}
              disabled={i === tabs.length - 1}
              aria-label={t("settings.tabs.moveDown", { tab: tab.label })}
              title={t("settings.tabs.moveDown", { tab: tab.label })}
              className={ARROW}
            >
              <span aria-hidden="true">↓</span>
            </button>
          </li>
        ))}
      </ol>
      {onReset && (
        <button type="button" onClick={onReset} className="self-start text-[11px] text-muted underline-offset-2 hover:text-fg hover:underline">
          {t("settings.tabs.orderReset")}
        </button>
      )}
    </div>
  );
}
