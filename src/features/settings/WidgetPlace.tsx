import type { Widget } from "../../lib/api";
import { t } from "../../i18n";
import { RowGroup, SliderRow } from "./controls";
import { SHARE } from "./widgetsModel";

const ROWS = ["top", "middle", "bottom"] as const;
const COLS = ["left", "center", "right"] as const;

type Props = { widget: Widget; widgets: Widget[]; monitors: string[]; home: string | null; onChange: (patch: Partial<Widget>) => void };

/** A small drawing of each monitor: nine places to jump to, and where the other widgets are. */
export default function WidgetPlace({ widget, widgets, monitors, home, onChange }: Props) {
  // One drawing even before the monitors are known.
  const screens: (string | null)[] = monitors.length > 1 ? monitors : [null];
  // Without a monitor, or with one unplugged since, a widget goes where the main window is.
  const of = (w: Widget) => (w.monitor && monitors.includes(w.monitor) ? w.monitor : home);
  const here = (w: Widget, screen: string | null) => screens.length === 1 || of(w) === screen;
  return (
    <div className="flex flex-col gap-2">
      <h4 className="text-xs font-semibold text-fg">{t("settings.widgets.place")}</h4>
      <div className="grid grid-cols-2 gap-2">
        {screens.map((screen, n) => {
          const label = screen ?? t("settings.widgets.mainMonitor");
          return (
            <figure key={label + n} className="flex flex-col gap-1">
              <div className={`relative aspect-video overflow-hidden rounded-lg border bg-ink ${here(widget, screen) ? "border-accent" : "border-edge"}`}>
                {widgets.filter((w) => w.on && here(w, screen)).map((w) => {
                  const { w: width, h: height } = SHARE[w.format];
                  return (
                    <span
                      key={w.id}
                      aria-hidden
                      className={`absolute rounded-sm ${w.id === widget.id ? "bg-accent" : "bg-line"}`}
                      style={{ width: `${width * 100}%`, height: `${height * 100}%`, left: `${w.x * (1 - width) * 100}%`, top: `${w.y * (1 - height) * 100}%` }}
                    />
                  );
                })}
                <div className="absolute inset-0 grid grid-cols-3 grid-rows-3">
                  {ROWS.flatMap((row, y) =>
                    COLS.map((col, x) => {
                      const spot = `${label}: ${t(`settings.widgets.at.${row}`)}, ${t(`settings.widgets.at.${col}`)}`;
                      return (
                        <button
                          key={row + col}
                          type="button"
                          disabled={widget.locked}
                          aria-label={spot}
                          title={spot}
                          onClick={() => onChange({ monitor: screen ?? widget.monitor, x: x / 2, y: y / 2 })}
                          className="group grid place-items-center"
                        >
                          <span className="h-1.5 w-1.5 rounded-full bg-muted group-hover:bg-accent group-focus-visible:bg-accent" />
                        </button>
                      );
                    }),
                  )}
                </div>
              </div>
              <figcaption className="truncate text-[11px] text-faint">{label}</figcaption>
            </figure>
          );
        })}
      </div>
      <p className="text-[11px] leading-snug text-faint">{t(widget.locked ? "settings.widgets.lockedHint" : "settings.widgets.placeHint")}</p>
      {!widget.locked && (
        <RowGroup>
          <SliderRow label={t("settings.widgets.across")} value={Math.round(widget.x * 100)} min={0} max={100} step={1} unit="%" onChange={(v) => onChange({ x: v / 100 })} />
          <SliderRow label={t("settings.widgets.down")} value={Math.round(widget.y * 100)} min={0} max={100} step={1} unit="%" onChange={(v) => onChange({ y: v / 100 })} />
        </RowGroup>
      )}
    </div>
  );
}
