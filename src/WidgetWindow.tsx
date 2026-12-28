import { useCallback, useEffect, useRef, useState } from "react";
import { listen } from "@tauri-apps/api/event";
import { getCurrentWindow } from "@tauri-apps/api/window";
import { api, type Widget } from "./lib/api";
import { useSharedPrivacy } from "./lib/privacy";
import { editWidget } from "./features/settings/widgetTarget";
import { useSeconds, useSharedFocus } from "./features/strip/sharedFocus";
import { createPillDrag } from "./features/strip/stripDrag";
import { useFit } from "./features/strip/useGrow";
import { nameOf } from "./features/widgets/catalog";
import { useWidgetData } from "./features/widgets/useWidgetData";
import WidgetCard from "./features/widgets/WidgetCard";
import WidgetPill from "./features/widgets/WidgetPill";

/** Leaving for a moment is not leaving: a short grace keeps the card from flickering shut. */
const CLOSE_MS = 250;
const ARROWS: Record<string, [number, number]> = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };

/** One widget in its own window: a card, or a pill that opens into it. */
export default function WidgetWindow() {
  const [id] = useState(() => new URLSearchParams(location.search).get("widget") ?? "");
  const { widget, feed, traffic } = useWidgetData(id);
  const privacy = useSharedPrivacy();
  const focus = useSharedFocus();
  const [hover, setHover] = useState(false);
  const [pinned, setPinned] = useState(false);
  /** Being dragged: a pill folds back, so it lands where it is dropped and not somewhere inside the card. */
  const [held, setHeld] = useState(false);
  const folded = useRef({ width: 0, height: 0 });
  const box = useRef<HTMLDivElement>(null);
  const closing = useRef<ReturnType<typeof setTimeout>>(undefined);
  const free = useRef(false);
  const dragger = useRef(createPillDrag((grab: { x: number; y: number }, commit) => api.widgetDrag(grab, free.current, commit)));
  const ready = !!widget && !!feed;
  useFit(box, widget?.scale ?? 100, api.widgetResize, ready);
  const now = useSeconds(ready && widget.items.some((i) => i === "clock" || i === "focus" || i === "event"));

  const enter = useCallback(() => {
    clearTimeout(closing.current);
    if (box.current && !box.current.dataset.open) folded.current = box.current.getBoundingClientRect();
    setHover(true);
  }, []);
  const leave = useCallback(() => {
    clearTimeout(closing.current);
    closing.current = setTimeout(() => setHover(false), CLOSE_MS);
  }, []);
  useEffect(() => () => clearTimeout(closing.current), []);

  // On macOS an inactive window gets no mouseenter/leave, so the app says where the cursor is; once it speaks, the
  // page's own events stop counting. Aimed at this window: without a target every widget would hear it.
  const native = useRef(false);
  useEffect(() => {
    const hears = (e: { payload: boolean }) => {
      native.current = true;
      if (e.payload) enter();
      else leave();
    };
    const off = listen<boolean>("widget-hover", hears, { target: getCurrentWindow().label });
    return () => void off.then((fn) => fn(), () => {});
  }, [enter, leave]);

  // Opening swaps what is under the mouse, and React misses the leave of an element that is gone: the page itself watches
  // for the mouse on the way out.
  useEffect(() => {
    if (!hover || native.current) return;
    const root = document.documentElement;
    const moved = (e: PointerEvent) => !box.current?.contains(e.target as Node) && leave();
    root.addEventListener("pointermove", moved);
    root.addEventListener("pointerleave", leave);
    return () => {
      root.removeEventListener("pointermove", moved);
      root.removeEventListener("pointerleave", leave);
    };
  }, [hover, leave]);

  // It takes the keyboard only when clicked, and gives it back on the way out.
  useEffect(() => {
    const away = () => {
      setPinned(false);
      void api.widgetFocus(false).catch(() => {});
    };
    window.addEventListener("blur", away);
    return () => window.removeEventListener("blur", away);
  }, []);

  if (!widget || !feed) return null;

  const pill = widget.format === "pill";
  const open = pill && !held && (pinned || (hover && widget.hover));
  const change = (patch: Partial<Widget>) => void api.widgetSet({ ...widget, ...patch }).catch(() => {});
  const press = (e: React.PointerEvent<HTMLDivElement>) => {
    const { width, height } = e.currentTarget.getBoundingClientRect();
    // Held at the same share of the pill as it was of the card.
    const [fx, fy] = open ? [folded.current.width / width, folded.current.height / height] : [1, 1];
    dragger.current.down(e.clientX, e.clientY, { x: Math.round(e.clientX * fx), y: Math.round(e.clientY * fy) });
  };
  const drop = () => {
    dragger.current.up();
    setHeld(false);
  };
  const focusHere = () => void api.widgetFocus(true).catch(() => {});

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Escape") {
      setPinned(false);
      setHover(false);
      return;
    }
    if (e.target !== e.currentTarget) return;
    const arrow = ARROWS[e.key];
    if (arrow && !widget.locked) {
      e.preventDefault();
      const step = e.shiftKey ? 1 : 10;
      void api.widgetNudge(arrow[0] * step, arrow[1] * step).catch(() => {});
    } else if (e.key === "Delete") change({ on: false });
  };

  const input = { feed, focus, traffic, now };
  return (
    <div className="flex h-screen items-start justify-start">
      <div
        ref={box}
        role="group"
        tabIndex={0}
        aria-label={nameOf(widget)}
        data-widget={widget.format}
        data-open={open || undefined}
        onKeyDown={onKeyDown}
        onMouseEnter={() => native.current || enter()}
        onMouseLeave={() => native.current || leave()}
        onPointerDown={(e) => {
          if (e.button === 0 && !widget.locked && !(e.target as HTMLElement).closest("input")) press(e);
        }}
        onPointerMove={(e) => {
          free.current = e.altKey;
          if (!dragger.current.move(e.clientX, e.clientY)) return;
          setHeld(true);
          if (!e.currentTarget.hasPointerCapture(e.pointerId)) e.currentTarget.setPointerCapture(e.pointerId);
        }}
        onPointerUp={drop}
        onPointerCancel={drop}
        // The click that ends a drag is not a click on what was under it.
        onClickCapture={(e) => dragger.current.moved() && e.stopPropagation()}
        onClick={(e) => {
          if ((e.target as HTMLElement).closest("button")) return;
          focusHere();
          // Only with the keyboard here: losing it is what lets go of the card.
          if (open) setPinned(true);
        }}
        style={{ opacity: hover || pinned ? 1 : widget.opacity / 100, zoom: widget.scale / 100 }}
        className={`w-max shrink-0 select-none overflow-hidden border bg-panel outline-none transition-opacity duration-200 focus-visible:border-accent ${pill && !open ? "rounded-[17px]" : "rounded-2xl"} ${open ? "border-accent" : "border-edge"}`}
      >
        {pill && !open ? (
          <WidgetPill
            widget={widget}
            input={input}
            privacy={privacy}
            onOpen={() => {
              setPinned(true);
              focusHere();
            }}
          />
        ) : (
          <WidgetCard widget={widget} input={input} privacy={privacy} onTop={() => change({ top: !widget.top })} onCustomize={() => editWidget(widget.id)} onHide={() => change({ on: false })} />
        )}
      </div>
    </div>
  );
}
