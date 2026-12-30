import { Suspense, type ComponentProps } from "react";
import type { useAgenda } from "../features/agenda/useAgenda";
import type { useNoteDraft } from "../features/notes/useNoteDraft";
import type { SectionId } from "../features/settings/settingsGroups";
import { TABS, type Tab } from "./TabBar";
import type { TabJump } from "./globalSearchHit";
import Skeleton from "../components/Skeleton";
import TasksTab from "../features/tasks/TasksTab";
import HomeTab from "../features/brief/HomeTab";
import NotesTab from "../features/notes/NotesTab";
import ClipboardTab from "../features/clipboard/ClipboardTab";
import AgendaTab from "../features/agenda/AgendaTab";
import {
  ActivityTab,
  AgentsTab,
  ContactsTab,
  GDriveTab,
  GithubTab,
  GitlabTab,
  GmailTab,
  GoogleTasksTab,
  MapTab,
  MarketTab,
  ModelsTab,
  PlannerTab,
  ReadsTab,
  RoutinesTab,
  SettingsTab,
  StatusTab,
  SteamTab,
  SystemTab,
  DevTab,
  WeatherTab,
} from "./lazyTabs";

type SettingsProps = ComponentProps<typeof SettingsTab>;

export interface TabContentProps {
  tab: Tab;
  today: string;
  tasksVersion: number;
  agenda: ReturnType<typeof useAgenda>;
  noteDraft: ReturnType<typeof useNoteDraft>;
  privacy: boolean;
  jump: TabJump;
  settingsFocus: SectionId | null;
  settings: Pick<SettingsProps, "hiddenTabs" | "onHiddenTabs" | "tabOrder" | "onTabOrder" | "layout" | "onLayout" | "pinned" | "onPinned" | "reminderLead" | "onReminderLead">;
  onError: (message: string) => void;
  onNotice: (message: string) => void;
  onTasksChanged: () => void;
  onChangeTab: (id: Tab) => void;
  onOpenLinkItem: (kind: "task" | "event", id: string) => void;
  onOpenSettingsAt: (section: SectionId) => void;
  onShowShortcuts: () => void;
}

/** The panel of the current tab; lazy tabs load behind a skeleton. */
export default function TabContent(p: TabContentProps) {
  const { tab, today, agenda, privacy, onError, onNotice } = p;
  return (
    <Suspense fallback={<Skeleton label={TABS.find((item) => item.id === tab)?.label ?? tab} />}>
      {tab === "home" && <HomeTab today={today} agenda={agenda.items} privacy={privacy} onError={onError} onTasksChanged={p.onTasksChanged} />}
      {tab === "tasks" && (
        <TasksTab
          today={today}
          version={p.tasksVersion}
          agenda={agenda.items}
          googleTasks={p.settings.hiddenTabs.includes("gtasks")}
          initialQuery={p.jump.query}
          querySeq={p.jump.seq}
          initialItem={p.jump.itemId}
          onError={onError}
        />
      )}
      {tab === "gtasks" && <GoogleTasksTab today={today} onError={onError} />}
      {tab === "routines" && <RoutinesTab today={today} version={p.tasksVersion} onError={onError} initialItem={p.jump.target === "routines" ? p.jump.itemId : undefined} querySeq={p.jump.seq} />}
      {tab === "planner" && (
        <PlannerTab today={today} version={p.tasksVersion} agenda={agenda.items} onError={onError} initialItem={p.jump.itemId} jumpDay={p.jump.day} querySeq={p.jump.seq} />
      )}
      {tab === "notes" && (
        <NotesTab
          today={today}
          agenda={agenda.items}
          privacy={privacy}
          initialQuery={p.jump.query}
          querySeq={p.jump.seq}
          initialNote={p.jump.note}
          onOpenTasks={() => p.onChangeTab("tasks")}
          onOpenAgenda={() => p.onChangeTab("agenda")}
          onOpenLinkItem={p.onOpenLinkItem}
          onError={onError}
          note={p.noteDraft}
        />
      )}
      {tab === "clipboard" && (
        <ClipboardTab privacy={privacy} initialQuery={p.jump.query} querySeq={p.jump.seq} initialItem={p.jump.itemId} onError={onError} />
      )}
      {tab === "agenda" && (
        <AgendaTab
          agenda={agenda}
          today={today}
          version={p.tasksVersion}
          privacy={privacy}
          initialQuery={p.jump.query}
          querySeq={p.jump.seq}
          initialEvent={p.jump.target === "agenda" ? p.jump.itemId : undefined}
          initialMeet={p.jump.target === "agenda" ? p.jump.meet : undefined}
          initialFile={p.jump.target === "transcripts" ? p.jump.itemId : undefined}
          onError={onError}
          onOpenSettings={() => p.onOpenSettingsAt("google")}
          onBooked={onNotice}
        />
      )}
      {tab === "github" && <GithubTab onError={onError} />}
      {tab === "gitlab" && <GitlabTab onError={onError} />}
      {tab === "steam" && <SteamTab onError={onError} />}
      {tab === "status" && <StatusTab />}
      {tab === "agents" && <AgentsTab onError={onError} onOpenSettings={() => p.onOpenSettingsAt("mcp")} />}
      {tab === "models" && <ModelsTab />}
      {tab === "weather" && <WeatherTab />}
      {tab === "map" && <MapTab />}
      {tab === "market" && <MarketTab />}
      {tab === "system" && <SystemTab />}
      {tab === "dev" && <DevTab />}
      {tab === "gmail" && <GmailTab onNotice={onNotice} initialQuery={p.jump.query} querySeq={p.jump.seq} initialItem={p.jump.target === "gmail" ? p.jump.itemId : undefined} />}
      {tab === "gdrive" && <GDriveTab onNotice={onNotice} initialQuery={p.jump.query} querySeq={p.jump.seq} initialItem={p.jump.target === "gdrive" ? p.jump.itemId : undefined} />}
      {tab === "contacts" && <ContactsTab onNotice={onNotice} initialQuery={p.jump.query} querySeq={p.jump.seq} initialItem={p.jump.target === "contacts" ? p.jump.itemId : undefined} />}
      {tab === "reads" && <ReadsTab onError={onError} initialQuery={p.jump.query} querySeq={p.jump.seq} initialItem={p.jump.target === "reads" ? p.jump.itemId : undefined} />}
      {tab === "activity" && <ActivityTab today={today} onError={onError} />}
      {tab === "settings" && <SettingsTab onError={onError} {...p.settings} onShowShortcuts={p.onShowShortcuts} focus={p.settingsFocus} />}
    </Suspense>
  );
}
