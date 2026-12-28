import type { Tab } from "../../shell/TabBar";
import { visibleTabs } from "../../shell/tabs";
import { moveTab, orderTabs } from "../../shell/tabOrder";
import { t } from "../../i18n";
import { SettingsSection } from "./SettingsSection";
import TabOrderList from "./TabOrderList";

type Props = {
  hidden: Tab[];
  /** Saved order of the tabs; empty means the shipped one. */
  order: Tab[];
  onOrder: (order: Tab[]) => void;
};

/** The order of the visible tabs; Ajustes always closes the bar, so it is not on the list. */
export default function TabOrderSection({ hidden, order, onOrder }: Props) {
  const ordered = orderTabs(visibleTabs(hidden), order).filter((tab) => tab.id !== "settings");
  const visible = ordered.map((tab) => tab.id);
  return (
    <SettingsSection title={t("settings.tabs.order")}>
      <TabOrderList
        tabs={ordered}
        onMove={(id, to) => onOrder(moveTab(order, visible, id, to))}
        onReset={order.length > 0 ? () => onOrder([]) : undefined}
      />
      <p className="text-[11px] leading-snug text-faint">{t("settings.tabs.orderHint")}</p>
    </SettingsSection>
  );
}
