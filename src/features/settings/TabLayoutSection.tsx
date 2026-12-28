import type { ComponentProps } from "react";
import { t } from "../../i18n";
import { SettingsSection } from "./SettingsSection";
import TabLayoutPicker from "./TabLayoutPicker";

export default function TabLayoutSection(props: ComponentProps<typeof TabLayoutPicker>) {
  return (
    <SettingsSection title={t("settings.tabs.layout")}>
      <TabLayoutPicker {...props} />
    </SettingsSection>
  );
}
