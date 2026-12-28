import { useEffect, useState, type ReactNode } from "react";
import { GROUPS, loadOpenGroups, saveOpenGroups, sectionMatches, type GroupId, type SectionId } from "./settingsGroups";
import BackupSection from "./BackupSection";
import SyncSection from "./SyncSection";
import ClipSection from "../clipboard/ClipSection";
import CalendarsSection from "../agenda/CalendarsSection";
import GoogleSection from "../google/GoogleSection";
import McpSection from "./McpSection";
import WindowSection from "./WindowSection";
import SidebarSection from "./SidebarSection";
import AlertPlaceSection from "./AlertPlaceSection";
import StripSection from "./StripSection";
import SecuritySection from "./SecuritySection";
import SkinPicker from "./SkinPicker";
import DensityPicker from "./DensityPicker";
import LanguagePicker from "./LanguagePicker";
import UpdateSection from "./UpdateSection";
import TabsSection from "./TabsSection";
import RemindersSection from "../alerts/RemindersSection";
import FocusSection from "../tasks/FocusSection";
import ProfilesSection from "../profiles/ProfilesSection";
import ActivitySection from "../activity/ActivitySection";
import DoNotDisturbSection from "../alerts/DoNotDisturbSection";
import AlertDisplaySection from "../alerts/AlertDisplaySection";
import FocusRulesSection from "../alerts/FocusRulesSection";
import DigestSection from "./DigestSection";
import BirthdaySection from "./BirthdaySection";
import MyPrAlertsSection from "../forge/MyPrAlertsSection";
import ReviewAlertsSection from "../forge/ReviewAlertsSection";
import BarAgendaSection from "./BarAgendaSection";
import FullscreenHoldSection from "./FullscreenHoldSection";
import AutostartSection from "./AutostartSection";
import ShortcutsSection from "./ShortcutsSection";
import SettingsGroup from "./SettingsGroup";
import { SensitiveZone } from "./SettingsSection";
import SearchField from "../../components/SearchField";
import type { Tab } from "../../shell/TabBar";
import type { TabLayout } from "../../shell/tabLayout";
import type { LeadMinutes } from "../alerts/reminderLead";
import { t } from "../../i18n";

type Props = {
  onError: (m: string) => void;
  hiddenTabs: Tab[];
  onHiddenTabs: (hidden: Tab[]) => void;
  tabOrder: Tab[];
  onTabOrder: (order: Tab[]) => void;
  layout: TabLayout;
  onLayout: (layout: TabLayout) => void;
  pinned: boolean;
  onPinned: (pinned: boolean) => void;
  reminderLead: LeadMinutes;
  onReminderLead: (lead: LeadMinutes) => void;
  onShowShortcuts: () => void;
  /** Section an empty state sent the user to: its group opens and it scrolls into view. */
  focus?: SectionId | null;
};

export default function SettingsTab({ onError, hiddenTabs, onHiddenTabs, tabOrder, onTabOrder, layout, onLayout, pinned, onPinned, reminderLead, onReminderLead, onShowShortcuts, focus = null }: Props) {
  const [open, setOpen] = useState<GroupId[]>(() => withFocus(loadOpenGroups(), focus));
  const [mounted, setMounted] = useState<GroupId[]>(open);
  const [revealed, setRevealed] = useState<SectionId[]>([]);
  const [query, setQuery] = useState("");
  const searching = query.trim() !== "";

  const markMounted = (ids: GroupId[]) =>
    setMounted((prev) => {
      const add = ids.filter((id) => !prev.includes(id));
      return add.length ? [...prev, ...add] : prev;
    });

  const sections: Record<SectionId, ReactNode> = {
    profiles: <ProfilesSection hidden={hiddenTabs} onHidden={onHiddenTabs} onError={onError} />,
    skin: <SkinPicker />,
    density: <DensityPicker />,
    language: <LanguagePicker />,
    tabs: <TabsSection hidden={hiddenTabs} onChange={onHiddenTabs} order={tabOrder} onOrder={onTabOrder} layout={layout} onLayout={onLayout} pinned={pinned} onPinned={onPinned} />,
    reminders: <RemindersSection lead={reminderLead} onChange={onReminderLead} />,
    birthday: <BirthdaySection onError={onError} />,
    digest: <DigestSection onError={onError} />,
    dnd: <DoNotDisturbSection onError={onError} />,
    alertDisplay: <AlertDisplaySection />,
    alertPlace: <AlertPlaceSection onError={onError} />,
    focusRules: <FocusRulesSection onError={onError} />,
    fullscreen: <FullscreenHoldSection onError={onError} />,
    reviewAlerts: <ReviewAlertsSection onError={onError} />,
    myPrAlerts: <MyPrAlertsSection onError={onError} />,
    activity: <ActivitySection onError={onError} />,
    focus: <FocusSection />,
    security: <SecuritySection onError={onError} />,
    google: <GoogleSection onError={onError} />,
    calendars: <CalendarsSection onError={onError} />,
    backup: <BackupSection onError={onError} />,
    sync: <SyncSection onError={onError} />,
    clipboard: <ClipSection onError={onError} />,
    mcp: <McpSection onError={onError} />,
    window: <WindowSection onError={onError} />,
    sidebar: <SidebarSection onError={onError} />,
    strip: <StripSection onError={onError} />,
    barAgenda: <BarAgendaSection onError={onError} />,
    autostart: <AutostartSection onError={onError} />,
    shortcuts: <ShortcutsSection onOpen={onShowShortcuts} onError={onError} />,
    update: <UpdateSection />,
  };

  useEffect(() => {
    if (!focus) return;
    // Clear an active search filter so the target section is never left hidden.
    setQuery("");
    setOpen((current) => withFocus(current, focus));
    const group = GROUPS.find((g) => [...g.sections, ...g.sensitive].includes(focus));
    if (group) markMounted([group.id]);
    requestAnimationFrame(() => document.querySelector(`[data-settings-section="${focus}"]`)?.scrollIntoView?.({ block: "start" }));
  }, [focus]);

  useEffect(() => {
    if (!searching) return;
    const hits = GROUPS.flatMap((g) => [...g.sections, ...g.sensitive].filter((s) => sectionMatches(s, g.id, query)));
    setRevealed((prev) => {
      const add = hits.filter((s) => !prev.includes(s));
      return add.length ? [...prev, ...add] : prev;
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searching, query]);

  function toggle(id: GroupId) {
    const opening = !open.includes(id);
    const next = opening ? [...open, id] : open.filter((g) => g !== id);
    setOpen(next);
    saveOpenGroups(next);
    if (opening) markMounted([id]);
  }

  // Filtered sections are hidden, not unmounted: remounting would repeat their loads (the update check, Google).
  const visible = (id: SectionId, group: GroupId) => !searching || sectionMatches(id, group, query);
  const shown = GROUPS.filter((g) => [...g.sections, ...g.sensitive].some((s) => visible(s, g.id)));
  const loaded = (section: SectionId, group: GroupId) => mounted.includes(group) || revealed.includes(section) || (searching && visible(section, group));

  return (
    <div className="flex h-full flex-col gap-3 overflow-y-auto pr-1 text-sm">
      <div data-settings-search className="sticky top-0 z-10 -mb-1 bg-panel/90 px-0.5 pb-1.5 pt-0.5 backdrop-blur-md">
        <SearchField
          value={query}
          onChange={setQuery}
          label={t("settings.search.label")}
          placeholder={t("settings.search.label")}
          compact
          footer={
            <p role="status" className={searching && shown.length === 0 ? "mt-1.5 text-xs text-faint" : "text-xs text-faint"}>
              {searching && shown.length === 0 ? t("settings.search.empty", { query: query.trim() }) : ""}
            </p>
          }
        />
      </div>
      {GROUPS.map((g) => (
        <div key={g.id} hidden={!shown.includes(g)}>
          <SettingsGroup
            id={g.id}
            title={t(`settings.group.${g.id}`)}
            open={searching || open.includes(g.id)}
            onToggle={() => toggle(g.id)}
          >
            {g.sections.map((s) => (
              <div key={s} data-settings-section={s} hidden={!visible(s, g.id)} className="scroll-mt-14">
                {loaded(s, g.id) ? sections[s] : null}
              </div>
            ))}
            {g.sensitive.length > 0 && (
              <div hidden={!g.sensitive.some((s) => visible(s, g.id))}>
                <SensitiveZone>
                  {g.sensitive.map((s) => (
                    <div key={s} data-settings-section={s} hidden={!visible(s, g.id)} className="scroll-mt-14">
                      {loaded(s, g.id) ? sections[s] : null}
                    </div>
                  ))}
                </SensitiveZone>
              </div>
            )}
          </SettingsGroup>
        </div>
      ))}
    </div>
  );
}

/** Opens the group holding the focused section for this visit only: the saved choice stays as the user left it. */
export function withFocus(open: GroupId[], focus: SectionId | null): GroupId[] {
  const group = focus && GROUPS.find((g) => [...g.sections, ...g.sensitive].includes(focus));
  return group && !open.includes(group.id) ? [...open, group.id] : open;
}
