import { useTabLayout } from "../../shell/tabLayout";
import PrTabIcon from "./PrTabIcon";
import { t, type MessageKey } from "../../i18n";
import type { PrTab } from "./PrView";

export const PANEL_ID = "pr-panel";
export const tabId = (k: PrTab) => `pr-tab-${k}`;
export type PrTabDef = { key: PrTab; label: MessageKey; count?: number };

const OPEN = "group-hover/rail:w-40 group-has-[:focus-visible]/rail:w-40 group-data-[pinned=true]/rail:w-40";
const SHOWN = "hidden group-hover/rail:inline group-has-[:focus-visible]/rail:inline group-data-[pinned=true]/rail:inline";

const Count = ({ n, on }: { n?: number; on: boolean }) =>
  n === undefined ? null : <span className={`rounded-full px-1.5 text-xs tabular-nums ${on ? "bg-accent text-on-accent" : "bg-edge text-muted"}`}>{n}</span>;

/** Vertical twin of the app's rail: icons only until hover/focus, with the same pin and flat active edge. */
export function PrTabRail({ tabs, tab, onChange }: { tabs: PrTabDef[]; tab: PrTab; onChange: (t: PrTab) => void }) {
  const { pinned, setPinned } = useTabLayout();
  function onKeyDown(e: React.KeyboardEvent) {
    const i = tabs.findIndex((x) => x.key === tab);
    const to = { ArrowDown: i + 1, ArrowUp: i - 1, Home: 0, End: tabs.length - 1 }[e.key];
    if (to === undefined) return;
    e.preventDefault();
    const target = tabs[(to + tabs.length) % tabs.length].key;
    onChange(target);
    document.getElementById(tabId(target))?.focus();
  }
  return (
    <div data-pinned={pinned} className="group/rail relative z-30 w-14 shrink-0 data-[pinned=true]:w-40">
      <div className={`absolute inset-y-0 left-0 flex w-14 flex-col overflow-hidden border-r border-edge bg-panel px-1.5 py-2 transition-[width] motion-reduce:transition-none ${OPEN}`}>
        <div role="tablist" aria-orientation="vertical" aria-label={t("forge.pr.tabs")} onKeyDown={onKeyDown} className="flex flex-1 flex-col gap-0.5">
          {tabs.map(({ key, label, count }) => (
            <button
              key={key}
              id={tabId(key)}
              type="button"
              role="tab"
              aria-selected={tab === key}
              aria-controls={PANEL_ID}
              tabIndex={tab === key ? 0 : -1}
              aria-label={`${t(label)}${count === undefined ? "" : ` ${count}`}`}
              title={t(label)}
              onClick={() => onChange(key)}
              className={`canto-hit flex h-9 w-full shrink-0 items-center gap-3 rounded-lg px-2.5 text-xs ${
                tab === key ? "bg-accent/12 font-semibold text-accent-text" : "text-muted hover:bg-hover hover:text-fg"
              }`}
            >
              <PrTabIcon tab={key} />
              <span aria-hidden="true" className={`${SHOWN} min-w-0 flex-1 truncate text-left`}>
                {t(label)}
              </span>
              <span aria-hidden="true" className={SHOWN}>
                <Count n={count} on={tab === key} />
              </span>
            </button>
          ))}
        </div>
        <button
          type="button"
          aria-pressed={pinned}
          title={pinned ? t("tabs.rail.unpin") : t("tabs.rail.pin")}
          aria-label={pinned ? t("tabs.rail.unpin") : t("tabs.rail.pin")}
          onClick={() => setPinned(!pinned)}
          className="canto-hit mt-1 flex h-8 w-full shrink-0 items-center gap-3 rounded-lg border-t border-edge px-2.5 text-xs text-faint hover:bg-hover hover:text-fg"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="shrink-0">
            <path d="M5 4h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2ZM9 4v16" />
          </svg>
          <span aria-hidden="true" className={`${SHOWN} truncate`}>
            {pinned ? t("tabs.rail.unpin") : t("tabs.rail.pin")}
          </span>
        </button>
      </div>
    </div>
  );
}
