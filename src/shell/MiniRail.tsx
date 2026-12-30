import { useEffect, useRef, useState } from "react";
import { api, type AgendaItem } from "../lib/api";
import { kindOf, toneOf, type AlertKind, type Tone } from "../features/alerts/alerts";
import { miniSize, type Mode, type MiniView } from "./windowMode";
import { t } from "../i18n";
import { summary } from "../features/alerts/AlertStrip";
import { CakeIcon } from "../components/CakeIcon";
import { BellIcon, ChecklistIcon, ClockIcon, NoteIcon, PullIcon } from "../components/Icons";
import ModeSwitcher from "./ModeSwitcher";
import type { Tab } from "./TabBar";

const ICON: Record<AlertKind, () => React.JSX.Element> = {
  meeting: ClockIcon,
  invite: ClockIcon,
  pr: PullIcon,
  task: ChecklistIcon,
  status: () => <BellIcon on={false} />,
  model: () => <BellIcon on={false} />,
  mention: NoteIcon,
  digest: ChecklistIcon,
  birthday: CakeIcon,
  weather: () => <BellIcon on={false} />,
  system: () => <BellIcon on={false} />,
};
const BAR: Record<Tone, string> = { danger: "bg-danger", warn: "bg-warn", accent: "bg-accent", muted: "bg-muted" };
const TINT: Record<Tone, string> = {
  danger: "bg-danger/15 text-danger",
  warn: "bg-warn/15 text-warn",
  accent: "bg-accent/15 text-accent-text",
  muted: "bg-muted/15 text-muted",
};
/** A new alert shows the icons for a moment, then the dock goes back to bars. */
const PEEK_MS = 2600;
/** Moving between two rows passes through the gap; without this the window would shrink and grow again. */
const LEAVE_MS = 250;

type Props = {
  alerts: AgendaItem[];
  mode: Mode;
  onOpen: (id: string) => void;
  onMode: (mode: Mode) => void;
  attention?: Partial<Record<Tab, number>>;
};

/** Mini mode: the whole window is this edge dock, one bar per pending alert. The window resizes to what is showing. */
export default function MiniRail({ alerts, mode, onOpen, onMode, attention = {} }: Props) {
  const [hover, setHover] = useState(false);
  const [row, setRow] = useState<string | null>(null);
  const [menu, setMenu] = useState(false);
  const [peek, setPeek] = useState(false);
  const leave = useRef<ReturnType<typeof setTimeout>>(undefined);
  const known = useRef(alerts.length);
  const peekTimer = useRef<ReturnType<typeof setTimeout>>(undefined);

  // No cleanup here: a shrink must not cancel the pending peek, or it would stick open.
  useEffect(() => {
    if (alerts.length > known.current) {
      setPeek(true);
      clearTimeout(peekTimer.current);
      peekTimer.current = setTimeout(() => setPeek(false), PEEK_MS);
    }
    known.current = alerts.length;
  }, [alerts.length]);
  useEffect(() => () => clearTimeout(peekTimer.current), []);

  const view: MiniView = menu ? "menu" : row ? "label" : hover || peek ? "icons" : "bars";
  const pending = Object.values(attention).reduce((n, v) => n + (v ?? 0), 0);
  const { width, height } = miniSize(view, alerts.length);
  useEffect(() => {
    void api.windowMiniResize(width, height).catch(() => {});
  }, [width, height]);
  useEffect(() => () => clearTimeout(leave.current), []);
  // The pointer can leave the OS window without a pointerleave (the dock resized under it, another app took
  // focus): collapsing then keeps the wide, mostly transparent dock from covering the screen's right edge.
  useEffect(() => {
    const collapse = () => {
      clearTimeout(leave.current);
      setHover(false);
      setRow(null);
    };
    window.addEventListener("blur", collapse);
    document.documentElement.addEventListener("mouseleave", collapse);
    return () => {
      window.removeEventListener("blur", collapse);
      document.documentElement.removeEventListener("mouseleave", collapse);
    };
  }, []);

  const enter = (id: string | null) => {
    clearTimeout(leave.current);
    setHover(true);
    setRow(id);
  };
  const exit = () => {
    clearTimeout(leave.current);
    leave.current = setTimeout(() => {
      setHover(false);
      setRow(null);
    }, LEAVE_MS);
  };
  const expanded = view !== "bars";

  return (
    <div
      role="group"
      aria-label={t("app.mini.label")}
      onPointerEnter={() => enter(row)}
      onPointerLeave={exit}
      className="flex h-screen flex-col items-end justify-center gap-2 overflow-hidden py-3"
    >
      {/* Focus expands the dock like the pointer does: the switcher is invisible while it is collapsed. */}
      <div
        onFocus={() => enter(null)}
        onBlur={exit}
        className={`mr-1.5 flex items-center gap-1.5 transition-opacity duration-150 ${expanded ? "opacity-100" : "opacity-0"}`}
      >
        <ModeSwitcher
          mode={mode}
          onPick={onMode}
          onOpenChange={setMenu}
          buttonClassName="rounded-full border border-edge bg-panel/95 text-muted backdrop-blur"
          menuClassName="fixed left-2 top-2 origin-top-left"
        />
        {pending > 0 && (
          <span aria-label={t("tabs.attention", { n: pending })} className="inline-flex h-4 min-w-4 items-center justify-center rounded-md bg-accent/20 px-1 text-[10px] tabular-nums text-accent-text">
            {pending > 99 ? 99 : pending}
          </span>
        )}
      </div>
      {alerts.length === 0 && (
        <span role="status" aria-label={t("app.mini.empty")} className="h-7 w-1.5 rounded-l-full bg-line" />
      )}
      {alerts.map((e, i) => {
        const tone = toneOf(e);
        const Icon = ICON[kindOf(e)];
        const label = row === e.id;
        return (
          <button
            key={e.id}
            type="button"
            onClick={() => onOpen(e.id)}
            onFocus={() => enter(e.id)}
            onBlur={exit}
            onPointerEnter={() => enter(e.id)}
            aria-label={t("app.mini.open", { title: e.title })}
            style={{ animationDelay: `${i * 45}ms` }}
            className={`canto-hit relative flex shrink-0 flex-row-reverse items-center overflow-hidden whitespace-nowrap rounded-l-full border border-r-0 p-0 text-left motion-safe:animate-borda motion-safe:transition-[width,height,background-color] motion-safe:duration-300 motion-safe:ease-entrar ${
              expanded ? "h-10 border-edge bg-panel/95 backdrop-blur" : "h-7 border-transparent"
            } ${label ? "w-[17rem] border-line" : expanded ? "w-10" : "w-6"}`}
          >
            <span aria-hidden="true" className={`absolute right-0 top-0 h-full w-1.5 transition-opacity duration-150 ${BAR[tone]} ${expanded ? "opacity-0" : "opacity-100"}`} />
            <span className={`m-1 grid size-8 shrink-0 place-items-center rounded-full transition-opacity duration-150 ${TINT[tone]} ${expanded ? "opacity-100" : "opacity-0"}`}>
              <Icon />
            </span>
            <span className={`min-w-0 flex-1 pl-3 leading-tight transition-opacity duration-150 ${label ? "opacity-100" : "opacity-0"}`}>
              <span className="block truncate text-xs font-semibold text-fg">{e.title}</span>
              <span className="block truncate text-[10.5px] text-muted">{summary(e)}</span>
            </span>
          </button>
        );
      })}
    </div>
  );
}
