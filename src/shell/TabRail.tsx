import { useEffect, useRef } from "react";
import { useIndicator } from "./useIndicator";
import { TAB_GROUP } from "./tabLayout";
import { t } from "../i18n";
import { panelId, tabId, type Tab, type TABS } from "./TabBar";
import TabIcon from "./TabIcon";
import VerticalRail, { RAIL_SHOWN } from "../components/VerticalRail";

type Props = {
  current: Tab;
  onChange: (t: Tab) => void;
  tabs: typeof TABS;
  pinned: boolean;
  onPinned: (pinned: boolean) => void;
};

/** The vertical twin of TabBar: the same WAI-ARIA tabs pattern with up/down arrows, and every tab always in reach. */
export default function TabRail({ current, onChange, tabs, pinned, onPinned }: Props) {
  const refs = useRef<Record<string, HTMLButtonElement | null>>({});
  const focusCurrent = useRef(false);
  const list = useRef<HTMLElement>(null);
  const box = useIndicator(list, () => refs.current[current], current);

  useEffect(() => {
    if (!focusCurrent.current) return;
    focusCurrent.current = false;
    refs.current[current]?.focus();
  }, [current]);

  function onKeyDown(e: React.KeyboardEvent) {
    const i = tabs.findIndex((tab) => tab.id === current);
    const target = {
      ArrowDown: (i + 1) % tabs.length,
      ArrowUp: (i - 1 + tabs.length) % tabs.length,
      Home: 0,
      End: tabs.length - 1,
    }[e.key];
    if (target === undefined) return;
    e.preventDefault();
    focusCurrent.current = true;
    onChange(tabs[target].id);
  }

  const items = tabs.filter((tab) => tab.id !== "settings");
  const settings = tabs.find((tab) => tab.id === "settings");

  const tabButton = (tab: (typeof TABS)[number]) => {
    const i = tabs.indexOf(tab);
    const on = current === tab.id;
    return (
      <button
        key={tab.id}
        ref={(el) => {
          refs.current[tab.id] = el;
        }}
        id={tabId(tab.id)}
        type="button"
        role="tab"
        aria-selected={on}
        aria-label={tab.label}
        aria-controls={on ? panelId(tab.id) : undefined}
        aria-keyshortcuts={i < 9 ? `Alt+${i + 1}` : undefined}
        tabIndex={on ? 0 : -1}
        title={`${tab.label}${i < 9 ? ` · Alt+${i + 1}` : ""}`}
        onClick={() => onChange(tab.id)}
        className={`relative canto-hit flex h-8 w-full shrink-0 items-center gap-3 rounded-lg px-2.5 text-xs transition-colors active:bg-active ${
          on
            ? "bg-edge/70 font-semibold text-fg before:absolute before:-left-1.5 before:inset-y-2 before:w-[3px] before:rounded-r before:bg-accent"
            : "text-muted hover:bg-hover hover:text-fg"
        }`}
      >
        <span className={on ? "text-accent-text" : ""}>
          <TabIcon tab={tab.id} />
        </span>
        <span aria-hidden="true" className={`${RAIL_SHOWN} truncate`}>
          {tab.label}
        </span>
      </button>
    );
  };

  let last: string | undefined;
  const indicator = box ? (
    <span
      aria-hidden="true"
      data-tab-indicator
      className="canto-indicator pointer-events-none absolute left-0 top-0 w-[3px] rounded-r bg-accent"
      style={{ height: Math.max(0, box.h - 16), transform: `translateY(${box.y + 8}px)` }}
    />
  ) : null;

  return (
    <VerticalRail
      label={t("tabs.label")}
      pinned={pinned}
      onPinned={onPinned}
      navRef={list}
      sliding={!!box}
      onKeyDown={onKeyDown}
      navClassName="canto-tabs relative flex min-h-0 flex-1 flex-col gap-0.5 overflow-y-auto overflow-x-hidden [scrollbar-width:none]"
      indicator={indicator}
    >
      {items.map((tab) => {
        const group = TAB_GROUP[tab.id];
        const heading = group && group !== last ? group : undefined;
        const gap = heading && last !== undefined;
        last = group ?? last;
        return (
          <div key={tab.id} className="contents">
            {heading && (
              <div aria-hidden="true" className={`flex h-4 shrink-0 items-center px-2.5 ${gap ? "mt-1.5" : ""}`}>
                <span className={`${RAIL_SHOWN} truncate text-2xs font-semibold uppercase tracking-widest text-faint`}>
                  {t(`tabs.group.${heading}`)}
                </span>
                <span className="h-px flex-1 bg-edge group-hover/rail:hidden group-has-[:focus-visible]/rail:hidden group-data-[pinned=true]/rail:hidden" />
              </div>
            )}
            {tabButton(tab)}
          </div>
        );
      })}
      <div className="min-h-2 flex-1" />
      {settings && tabButton(settings)}
    </VerticalRail>
  );
}
