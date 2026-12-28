import { useEffect, useRef, useState, type ReactNode } from "react";
import { GROUPS, sectionMatches, sectionsOf, type GroupId, type PageId, type SectionId } from "./settingsGroups";
import { loadPlace, parsePlace, placeOf, savePlace, type Place } from "./settingsPlace";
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
import WidgetsSection from "./WidgetsSection";
import { useWidgetPage } from "./widgetTarget";
import SecuritySection from "./SecuritySection";
import SkinPicker from "./SkinPicker";
import DensityPicker from "./DensityPicker";
import LanguagePicker from "./LanguagePicker";
import UpdateSection from "./UpdateSection";
import TabsSection from "./TabsSection";
import TabOrderSection from "./TabOrderSection";
import TabLayoutSection from "./TabLayoutSection";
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
import PageHeading from "./PageHeading";
import PageTabs from "./PageTabs";
import { SensitiveZone } from "./SettingsSection";
import SubTabs from "../../components/SubTabs";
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
  /** Section an empty state sent the user to: its tab opens and it scrolls into view. */
  focus?: SectionId | null;
};

export default function SettingsTab({ onError, hiddenTabs, onHiddenTabs, tabOrder, onTabOrder, layout, onLayout, pinned, onPinned, reminderLead, onReminderLead, onShowShortcuts, focus = null }: Props) {
  const root = useRef<HTMLDivElement>(null);
  const [place, setPlace] = useState<Place>(() => (focus && placeOf(focus)) || loadPlace());
  /** Page each tab was left on, so going back and forth does not lose it. */
  const [left, setLeft] = useState<Partial<Record<GroupId, PageId>>>({});
  const [loaded, setLoaded] = useState<SectionId[]>([]);
  const [query, setQuery] = useState("");
  const searching = query.trim() !== "";

  const sections: Record<SectionId, ReactNode> = {
    profiles: <ProfilesSection hidden={hiddenTabs} onHidden={onHiddenTabs} onError={onError} />,
    skin: <SkinPicker />,
    density: <DensityPicker />,
    language: <LanguagePicker />,
    tabs: <TabsSection hidden={hiddenTabs} onChange={onHiddenTabs} />,
    tabOrder: <TabOrderSection hidden={hiddenTabs} order={tabOrder} onOrder={onTabOrder} />,
    tabLayout: <TabLayoutSection layout={layout} onLayout={onLayout} pinned={pinned} onPinned={onPinned} />,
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
    widgets: <WidgetsSection onError={onError} />,
    barAgenda: <BarAgendaSection onError={onError} />,
    autostart: <AutostartSection onError={onError} />,
    shortcuts: <ShortcutsSection onOpen={onShowShortcuts} onError={onError} />,
    update: <UpdateSection />,
  };

  useEffect(() => {
    const target = focus && placeOf(focus);
    if (!target) return;
    // Clear an active search so the target section is never left filtered out. The saved tab stays as the user left it.
    setQuery("");
    setPlace(target);
    requestAnimationFrame(() => document.querySelector(`[data-settings-section="${focus}"]`)?.scrollIntoView?.({ block: "start" }));
  }, [focus]);

  useWidgetPage(go);
  function go(next: Place) {
    setPlace(next);
    setLeft((prev) => ({ ...prev, [next.group]: next.page }));
    savePlace(next);
    if (root.current) root.current.scrollTop = 0;
  }

  function openFound(next: Place) {
    setQuery("");
    go(next);
    requestAnimationFrame(() => root.current?.querySelector<HTMLElement>('[role="tab"][aria-selected="true"]')?.focus());
  }

  const visible = (id: SectionId, group: GroupId, page: PageId) => (searching ? sectionMatches(id, group, query) : place.group === group && place.page === page);
  const shown = GROUPS.flatMap((g) => g.pages.flatMap((p) => sectionsOf(p).filter((s) => visible(s, g.id, p.id))));
  // Once shown, a section stays mounted and is only hidden: remounting would repeat its loads (the update check, Google).
  const fresh = shown.filter((s) => !loaded.includes(s));
  if (fresh.length > 0) setLoaded([...loaded, ...fresh]);

  const current = GROUPS.find((g) => g.id === place.group) ?? GROUPS[0];
  const pageTitle = (id: PageId) => (id === "all" ? "" : t(`settings.page.${id}`));
  const pathOf = (group: GroupId, page: PageId) => [t(`settings.group.${group}`), pageTitle(page)].filter(Boolean).join(" › ");
  const status = !searching ? "" : shown.length > 0 ? t("settings.search.found", { n: shown.length }) : t("settings.search.empty", { query: query.trim() });
  const slot = (s: SectionId) => (
    <div key={s} data-settings-section={s} hidden={!shown.includes(s)} className="scroll-mt-32">
      {loaded.includes(s) ? sections[s] : null}
    </div>
  );

  return (
    <div ref={root} className="flex h-full flex-col gap-3 overflow-y-auto pr-1 text-sm">
      <div data-settings-search className="sticky top-0 z-10 shrink-0 bg-panel/90 pb-1 pt-0.5 backdrop-blur-md">
        <SearchField
          value={query}
          onChange={setQuery}
          label={t("settings.search.label")}
          placeholder={t("settings.search.label")}
          compact
          footer={
            <p role="status" className={searching ? "mt-1.5 text-xs text-faint" : "text-xs text-faint"}>
              {status}
            </p>
          }
        />
        {!searching && (
          <>
            <SubTabs
              label={t("settings.groups")}
              tabs={GROUPS.map((g) => ({ key: g.id, label: t(`settings.group.${g.id}`) }))}
              value={current.id}
              onChange={(id) => go(parsePlace(`${id}/${left[id] ?? ""}`))}
            />
            {current.pages.length > 1 && (
              <PageTabs
                label={t(`settings.group.${current.id}`)}
                pages={current.pages.map((p) => ({ id: p.id, title: pageTitle(p.id) }))}
                value={place.page}
                onChange={(page) => go({ group: current.id, page })}
              />
            )}
          </>
        )}
      </div>
      {GROUPS.flatMap((g) =>
        g.pages.map((p) => (
          <div key={`${g.id}/${p.id}`} data-settings-page={`${g.id}/${p.id}`} hidden={!sectionsOf(p).some((s) => shown.includes(s))} className="flex shrink-0 flex-col gap-5 pb-2">
            <PageHeading path={pathOf(g.id, p.id)} onOpen={searching ? () => openFound({ group: g.id, page: p.id }) : undefined} />
            {p.sections.map(slot)}
            {p.sensitive.length > 0 && (
              <div hidden={!p.sensitive.some((s) => shown.includes(s))}>
                <SensitiveZone>{p.sensitive.map(slot)}</SensitiveZone>
              </div>
            )}
          </div>
        )),
      )}
    </div>
  );
}
