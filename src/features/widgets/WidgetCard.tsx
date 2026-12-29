import { CrossIcon, LockIcon, PinIcon } from "../../components/Icons";
import type { Widget, WidgetItem } from "../../lib/api";
import { maxSize, useScreenRoom } from "../../lib/screenRoom";
import { t } from "../../i18n";
import { MusicControls, MusicTitle } from "../strip/StripMusic";
import { CONTEXTS, nameOf, PRIVATE } from "./catalog";
import { openTab } from "./widgetActions";
import WidgetCapture from "./WidgetCapture";
import { CONTEXT_ICONS, SlidersIcon } from "./widgetIcons";
import WidgetRow from "./WidgetRow";
import { rowsOf, type RowInput } from "./widgetRows";

/** The header, the padding and the gap kept from the edges of the screen. */
const AROUND = 64;
const BUTTON = "canto-hit grid h-6 w-6 shrink-0 place-items-center rounded-md hover:bg-fg/10";

function Item({ item, input, privacy }: { item: WidgetItem; input: RowInput; privacy: boolean }) {
  if (item === "capture") return input.feed.locked ? null : <WidgetCapture />;
  const track = input.feed.now.music;
  if (item === "music" && track) {
    return (
      <li className="flex min-h-[28px] items-center gap-2 rounded-md px-1.5 text-xs">
        <MusicTitle track={track} privacy={privacy} wide />
        <MusicControls track={track} />
      </li>
    );
  }
  return rowsOf(item, input).map((data) => <WidgetRow key={data.key} item={item} data={data} privacy={privacy} />);
}

type Props = { widget: Widget; input: RowInput; privacy: boolean; onTop: () => void; onCustomize: () => void; onHide: () => void };

export default function WidgetCard({ widget, input, privacy, onTop, onCustomize, onHide }: Props) {
  const name = nameOf(widget);
  const closed = input.feed.locked && widget.items.some((i) => PRIVATE.has(i));
  const screen = useScreenRoom();
  return (
    <div className="w-[276px] p-1.5">
      <header className="flex items-center gap-1.5 pb-0.5 pl-1.5">
        <span className="shrink-0" style={{ color: CONTEXTS[widget.context].tint }}>
          {CONTEXT_ICONS[widget.context]}
        </span>
        <h1 className="min-w-0 flex-1 truncate text-xs font-semibold text-fg">{name}</h1>
        <button type="button" onClick={onTop} aria-pressed={widget.top} aria-label={t("widgets.onTop")} title={t(widget.top ? "widgets.isOnTop" : "widgets.isBehind")} className={`${BUTTON} ${widget.top ? "text-accent" : "text-faint"}`}>
          <PinIcon filled={widget.top} />
        </button>
        <button type="button" onClick={onCustomize} aria-label={t("widgets.customize", { name })} title={t("strip.customize")} className={`${BUTTON} text-muted`}>
          <SlidersIcon />
        </button>
        <button type="button" onClick={onHide} aria-label={t("widgets.hide", { name })} title={t("strip.hide")} className={`${BUTTON} text-muted`}>
          <CrossIcon />
        </button>
      </header>
      <ul style={{ maxHeight: maxSize(screen.height, AROUND, widget.scale) }} className="flex flex-col overflow-y-auto [&>*]:shrink-0">
        {widget.items.map((item) => (
          <Item key={item} item={item} input={input} privacy={privacy} />
        ))}
        {closed && (
          <li>
            <button type="button" onClick={() => openTab("home")} className="flex min-h-[28px] w-full items-center gap-2 rounded-md px-1.5 text-left text-xs text-muted hover:bg-fg/5 hover:text-fg">
              <span className="grid w-9 shrink-0 place-items-center">
                <LockIcon />
              </span>
              {t("widgets.locked")}
            </button>
          </li>
        )}
        {widget.items.length === 0 && <li className="px-1.5 py-2 text-xs text-muted">{t("widgets.empty")}</li>}
      </ul>
    </div>
  );
}
