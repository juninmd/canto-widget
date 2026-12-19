import type { TabLayout } from "../../shell/tabLayout";
import { t } from "../../i18n";
import { RowGroup, SwitchRow } from "./controls";

type Props = {
  layout: TabLayout;
  onLayout: (layout: TabLayout) => void;
  pinned: boolean;
  onPinned: (pinned: boolean) => void;
};

const OPTIONS: TabLayout[] = ["horizontal", "vertical", "dock"];

/** Small previews of the window, so each tab layout reads without trying it first. */
export default function TabLayoutPicker({ layout, onLayout, pinned, onPinned }: Props) {
  return (
    <div className="flex flex-col gap-2.5">
      <div role="radiogroup" aria-label={t("settings.tabs.layout")} className="grid grid-cols-3 gap-2">
        {OPTIONS.map((option) => {
          const active = layout === option;
          return (
            <button
              key={option}
              type="button"
              role="radio"
              aria-checked={active}
              onClick={() => onLayout(option)}
              className={`canto-hit flex flex-col gap-1.5 rounded-xl border p-2 text-left transition-colors ${
                active ? "border-accent bg-accent/10" : "border-edge bg-ink/40 hover:border-line hover:bg-hover/60"
              }`}
            >
              <span
                aria-hidden="true"
                className={`flex h-12 gap-1 rounded-md border bg-panel p-1 ${
                  active ? "border-accent/50" : "border-edge"
                } ${option === "vertical" ? "" : option === "dock" ? "flex-col-reverse" : "flex-col"}`}
              >
                <span
                  className={`rounded-sm ${active ? "bg-accent" : "bg-line/70"} ${
                    option === "vertical" ? "w-2" : option === "dock" ? "mx-auto h-2 w-8 rounded-full" : "h-2"
                  }`}
                />
                <span className="flex-1 rounded-sm bg-edge/60" />
              </span>
              <span className="text-xs font-semibold text-fg">{t(`settings.tabs.${option}`)}</span>
              <span className="text-[11px] leading-snug text-faint">{t(`settings.tabs.${option}Hint`)}</span>
            </button>
          );
        })}
      </div>
      <RowGroup>
        <SwitchRow
          checked={pinned}
          disabled={layout !== "vertical"}
          onChange={onPinned}
          label={t("settings.tabs.pin")}
        />
      </RowGroup>
    </div>
  );
}
