import { useCallback, useEffect, useRef, useState } from "react";
import { emit, listen } from "@tauri-apps/api/event";
import { api, type StripItem } from "./lib/api";
import { OPEN_TAB_EVENT } from "./features/alerts/alertEvents";
import StripGlance from "./features/strip/StripGlance";
import StripRow from "./features/strip/StripRow";
import { useBird } from "./features/strip/useBird";
import { useBirdDrop } from "./features/strip/useBirdDrop";
import { useSharedFocus } from "./features/strip/sharedFocus";
import { usePillAlerts } from "./features/strip/usePillAlerts";
import { takesAlerts } from "./features/strip/useStripConfig";
import { useStripData } from "./features/strip/useStripData";
import { ITEM_TAB } from "./features/strip/stripModel";
import { nextFocus } from "./features/strip/stripKeys";
import { createPillDrag } from "./features/strip/stripDrag";

const SIDE = { start: "justify-start", center: "justify-center", end: "justify-end" } as const;
/** Leaving the pill for the card is not leaving: a short grace keeps it from flickering shut on the way. */
const CLOSE_MS = 250;

/** The mini-dashboard's own window: a pill on the screen edge, with the day a hover or a click away. */
export default function StripWindow() {
  const { cfg, snap } = useStripData();
  const focus = useSharedFocus();
  const bird = useBird(cfg, snap, focus !== null);
  const catcher = useBirdDrop(bird, cfg?.helper?.drop ?? true);
  const [hover, setHover] = useState(false);
  const [pinned, setPinned] = useState(false);
  const content = useRef<HTMLDivElement>(null);
  const closing = useRef<ReturnType<typeof setTimeout>>(undefined);
  // Growing under the cursor would take the copied image away from the hand reaching for it; a click still grows.
  const still = cfg?.mode !== "all" && !!snap?.shot && !snap.code;
  const alerts = usePillAlerts(takesAlerts(cfg), pinned, cfg?.edge === "bottom", cfg?.scale);
  const open = (hover && cfg?.hover !== false && !still) || pinned || alerts.arrived;
  const { settle, enter: visit, leave: left } = alerts;

  // The pill goes wherever it covers nothing; the app moves the window with the real cursor.
  const dragger = useRef(createPillDrag(api.stripDrag));
  const dragProps = {
    onPointerDown: (e: React.PointerEvent<HTMLButtonElement>) => {
      if (e.button !== 0) return;
      const box = content.current?.getBoundingClientRect();
      const pill = e.currentTarget.getBoundingClientRect();
      const x = box ? e.clientX - box.left - box.width / 2 : 0;
      dragger.current.down(e.clientX, e.clientY, { x, y: e.clientY - pill.top, height: pill.height });
    },
    onPointerMove: (e: React.PointerEvent<HTMLButtonElement>) => {
      if (dragger.current.move(e.clientX, e.clientY) && !e.currentTarget.hasPointerCapture(e.pointerId)) {
        e.currentTarget.setPointerCapture(e.pointerId);
      }
    },
    onPointerUp: () => dragger.current.up(),
    onPointerCancel: () => dragger.current.up(),
  };
  const toggle = () => {
    if (dragger.current.moved()) return;
    settle();
    setPinned((p) => !p);
  };

  const enter = useCallback(() => {
    clearTimeout(closing.current);
    visit();
    setHover(true);
  }, [visit]);
  const leave = useCallback(() => {
    clearTimeout(closing.current);
    closing.current = setTimeout(() => {
      setHover(false);
      left();
    }, CLOSE_MS);
  }, [left]);
  useEffect(() => () => clearTimeout(closing.current), []);

  // On macOS the app answers where the cursor is (an inactive window never gets mouseenter/leave, and a stale
  // "enter" kept the details open for good); once it speaks, the page's own events stop counting.
  const native = useRef(false);
  useEffect(() => {
    const off = listen<boolean>("strip-hover", (e) => {
      native.current = true;
      if (e.payload) enter();
      else leave();
    });
    return () => void off.then((fn) => fn(), () => {});
  }, [enter, leave]);

  // Clicking away from a pinned pill lets it go.
  useEffect(() => {
    const unpin = () => setPinned(false);
    window.addEventListener("blur", unpin);
    return () => window.removeEventListener("blur", unpin);
  }, []);

  // Only a pinned pill takes focus: hovering must never steal the keyboard from the app in front.
  useEffect(() => {
    void api.stripFocus(pinned).catch(() => {});
  }, [pinned]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setPinned(false);
        setHover(false);
        settle();
        return;
      }
      const navs = Array.from(content.current?.querySelectorAll<HTMLElement>("[data-nav]") ?? []);
      const at = navs.indexOf(document.activeElement as HTMLElement);
      const to = nextFocus(e.key, at, navs.length);
      if (to === null) return;
      e.preventDefault();
      navs[to]?.focus();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [settle]);

  const openItem = (item: StripItem) => {
    void emit(OPEN_TAB_EVENT, ITEM_TAB[item]);
    void api.mainShow();
  };

  const openAgents = () => {
    void api.agentsSeen().catch(() => {});
    void emit(OPEN_TAB_EVENT, "agents");
    void api.mainShow();
  };

  const customize = () => {
    void emit(OPEN_TAB_EVENT, "settings");
    void api.mainShow();
  };

  const hide = () => {
    if (!cfg) return;
    setPinned(false);
    void api.stripConfigSet({ ...cfg, enabled: false }).catch(() => {});
  };

  // Nothing to show yet: an empty pill would only flash and then grow.
  if (!cfg || !snap) return null;
  const bottom = cfg.edge === "bottom";
  const actions = { onOpen: openItem, onAgents: openAgents, onCustomize: customize, onHide: hide };
  const shared = { cfg, snap, bird: catcher.over && bird ? { ...bird, mood: "eat" as const } : bird, focus, open, content, drag: dragProps, alerts: alerts.parts(open, toggle), onToggle: toggle, ...actions };
  // The window keeps the side it is anchored to, so the room for the growth must open away from it.
  const side = cfg.pos == null ? SIDE[cfg.align ?? "center"] : SIDE.center;
  return (
    <div className={`flex h-screen ${side} ${bottom ? "items-end" : "items-start"}`}>
      <div
        ref={content}
        {...catcher.handlers}
        onMouseEnter={() => native.current || enter()}
        onMouseLeave={() => native.current || leave()}
        // Faded while nobody looks; a hover or a pin brings it to full strength.
        style={{ opacity: open || alerts.fresh || catcher.over ? 1 : (cfg.opacity ?? 100) / 100, zoom: (cfg.scale ?? 100) / 100 }}
        className={`flex w-max flex-col items-center gap-1.5 p-0.5 transition-opacity duration-200 ${catcher.over ? "rounded-[20px] outline-2 outline-accent" : ""} ${bottom ? "flex-col-reverse" : ""}`}
      >
        {cfg.mode === "all" ? <StripRow {...shared} /> : <StripGlance {...shared} />}
      </div>
    </div>
  );
}
