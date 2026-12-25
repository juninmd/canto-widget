import type { Tab } from "../../shell/TabBar";
import { HIDEABLE, visibleTabs } from "../../shell/tabs";
import { moveTab, orderTabs } from "../../shell/tabOrder";
import TabOrderList from "./TabOrderList";
import { t } from "../../i18n";
import { SettingsSection } from "./SettingsSection";
import TabLayoutPicker from "./TabLayoutPicker";
import type { TabLayout } from "../../shell/tabLayout";

type Props = {
  hidden: Tab[];
  onChange: (hidden: Tab[]) => void;
  /** Saved order of the tabs; empty means the shipped one. */
  order: Tab[];
  onOrder: (order: Tab[]) => void;
  layout: TabLayout;
  onLayout: (layout: TabLayout) => void;
  pinned: boolean;
  onPinned: (pinned: boolean) => void;
};

/** Hiding a tab only takes it off the bar; its data stays in the vault. */
export default function TabsSection({ hidden, onChange, order, onOrder, layout, onLayout, pinned, onPinned }: Props) {
  const shown = HIDEABLE.filter((t) => !hidden.includes(t.id)).length;
  const ordered = orderTabs(visibleTabs(hidden), order).filter((tab) => tab.id !== "settings");
  const visible = ordered.map((tab) => tab.id);
  return (
    <div className="flex flex-col gap-3">
      <SettingsSection title={t("settings.tabs.layout")}>
        <TabLayoutPicker layout={layout} onLayout={onLayout} pinned={pinned} onPinned={onPinned} />
      </SettingsSection>
      <SettingsSection title={t("settings.tabs.title")}>
        <div className="grid grid-cols-2 gap-1 rounded-xl border border-edge bg-ink/40 p-2">
          {HIDEABLE.map((tab) => {
            const on = !hidden.includes(tab.id);
            // At least one tab besides Ajustes stays, or the widget turns into a settings screen.
            const last = on && shown === 1;
            return (
              <label
                key={tab.id}
                className={`flex min-h-[30px] items-center gap-2 rounded-lg px-2 py-1 text-xs transition-colors ${
                  last ? "cursor-default opacity-60" : "cursor-pointer hover:bg-hover/60"
                } ${on ? "text-fg" : "text-muted"}`}
              >
                <input
                  type="checkbox"
                  checked={on}
                  disabled={last}
                  onChange={(e) => onChange(e.target.checked ? hidden.filter((h) => h !== tab.id) : [...hidden, tab.id])}
                  className="canto-box"
                />
                <span className="truncate">{tab.label}</span>
              </label>
            );
          })}
        </div>
        <p className="text-[11px] leading-snug text-faint">{t("settings.tabs.hint")}</p>
        <p className="text-[11px] leading-snug text-faint">{t("settings.tabs.gtasksHint")}</p>
      </SettingsSection>
      <SettingsSection title={t("settings.tabs.order")}>
        <TabOrderList
          tabs={ordered}
          onMove={(id, to) => onOrder(moveTab(order, visible, id, to))}
          onReset={order.length > 0 ? () => onOrder([]) : undefined}
        />
        <p className="text-[11px] leading-snug text-faint">{t("settings.tabs.orderHint")}</p>
      </SettingsSection>
    </div>
  );
}
