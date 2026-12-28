import { Fragment } from "react";
import { LockIcon } from "../../components/Icons";
import type { Widget } from "../../lib/api";
import { MusicControls } from "../strip/StripMusic";
import { CONTEXTS, nameOf, PRIVATE } from "./catalog";
import { CONTEXT_ICONS, ITEM_ICONS } from "./widgetIcons";
import { pillPart } from "./widgetPillText";
import type { RowInput, Tone } from "./widgetRows";

const TEXT: Record<Tone, string> = { "": "text-fg", ok: "text-ok", warn: "text-warn", danger: "text-danger" };

type Props = { widget: Widget; input: RowInput; privacy: boolean; onOpen: () => void };

/** The same items in one line; a click or a hover opens the card. */
export default function WidgetPill({ widget, input, privacy, onOpen }: Props) {
  const parts = widget.items.flatMap((item) => {
    const part = pillPart(item, input);
    return part ? [{ item, part }] : [];
  });
  const track = widget.items.includes("music") ? input.feed.now.music : null;
  const closed = input.feed.locked && widget.items.some((i) => PRIVATE.has(i));
  return (
    <div className="flex items-center whitespace-nowrap">
      <button type="button" aria-expanded={false} aria-label={nameOf(widget)} onClick={onOpen} className="canto-hit flex h-8 items-center gap-2.5 px-3.5 text-xs font-medium">
        {(parts.length === 0 || closed) && (
          <span className="flex items-center gap-1.5 text-muted">
            <span style={{ color: CONTEXTS[widget.context].tint }}>{closed ? <LockIcon /> : CONTEXT_ICONS[widget.context]}</span>
            {parts.length === 0 && nameOf(widget)}
          </span>
        )}
        {parts.map(({ item, part }, i) => (
          <Fragment key={item}>
            {i > 0 && <span aria-hidden className="h-3 w-px bg-edge" />}
            <span className={`tnum flex items-center gap-1 ${TEXT[part.tone]}`}>
              <span className="text-muted">{ITEM_ICONS[item]}</span>
              <span className={privacy && part.names ? "blur-sm select-none" : ""}>{part.text}</span>
            </span>
          </Fragment>
        ))}
      </button>
      {track && <MusicControls track={track} className="mr-1.5" />}
    </div>
  );
}
