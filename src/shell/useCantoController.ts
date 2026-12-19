import { useCallback, useEffect, useRef, useState } from "react";
import { api, errText } from "../lib/api";
import { useVaultStatus } from "./useVaultStatus";
import { useOnline, useOnReconnect } from "../lib/useOnline";
import { requestRefresh } from "../lib/refreshEvent";
import { useAgenda } from "../features/agenda/useAgenda";
import { useNoteDraft } from "../features/notes/useNoteDraft";
import { useUpdateNotice } from "./useUpdateNotice";
import { useWindowMode } from "./useWindowMode";
import { useAlertList } from "../features/alerts/useAlertList";
import { focusShortcut, focusShortcutSoon, useShortcuts } from "./shortcuts";
import { buildCommands, nextMeeting } from "./paletteCommands";
import { copyDaySummary } from "../features/tasks/copySummary";
import { applySkin } from "../lib/theme";
import { onboardingSeen } from "./onboardingSeen";
import { useToday } from "../lib/useToday";
import type { SectionId } from "../features/settings/settingsGroups";
import { useHiddenTabs, visibleTabs } from "./tabs";
import { useTabLayout } from "./tabLayout";
import { useReminderLead } from "../features/alerts/reminderLead";
import { usePrivacyMode } from "../lib/privacy";
import { panelId, type Tab } from "./TabBar";
import { focusStore } from "../features/tasks/focus";
import { useAppEvents } from "./useAppEvents";
import { preloadTabs } from "./lazyTabs";
import { preloadOverlays } from "./lazyOverlays";
import { useToast } from "../lib/toast";
import { useWifiProfile } from "../features/profiles/useWifiProfile";
import { useFocusSummary } from "../features/alerts/focusMode";
import { useClearOnLock } from "./useClearOnLock";
import { LANGUAGE, t } from "../i18n";
import { useDayBriefEvents } from "../features/brief/useDayBriefOpen";
import { hideWindow } from "../lib/windowShown";
import { MOD_KEY } from "../lib/platform";

/** State and actions of the main window; App.tsx only lays out the shell around them. */
export function useCantoController() {
  const [hiddenTabs, setHiddenTabs] = useHiddenTabs();
  const tabs = visibleTabs(hiddenTabs);
  const { layout, setLayout, pinned, setPinned } = useTabLayout();
  const [tab, setTab] = useState<Tab>(() => tabs[0].id);
  // Cleared on every manual tab switch so a stale jump doesn't re-seed a tab's search later.
  const [jumpQuery, setJumpQuery] = useState("");
  // Bumped per global-search jump so an already-open tab re-seeds, even with the same query.
  const [jumpSeq, setJumpSeq] = useState(0);
  // An empty state's "configure" button lands on its section, not on the top of Ajustes; any other switch forgets it.
  const [settingsFocus, setSettingsFocus] = useState<SectionId | null>(null);
  const changeTab = useCallback((id: Tab) => {
    setJumpQuery("");
    setSettingsFocus(null);
    setTab(id);
  }, []);
  const openSettings = useCallback(() => changeTab("settings"), [changeTab]);
  const openSettingsAt = useCallback(
    (section: SectionId) => {
      changeTab("settings");
      setSettingsFocus(section);
    },
    [changeTab],
  );
  const openUpdateSettings = useCallback(() => openSettingsAt("update"), [openSettingsAt]);
  const notify = useToast();
  const setError = useCallback((message: string) => notify({ message, type: "erro" }), [notify]);
  const { status, error: statusError, checking, refresh } = useVaultStatus(setError);
  const today = useToday();
  useClearOnLock(status?.unlocked === true);
  const agenda = useAgenda(status?.unlocked === true);
  const noteDraft = useNoteDraft(status?.unlocked === true);
  const [reminderLead, setReminderLead] = useReminderLead();
  const { privacy, togglePrivacy } = usePrivacyMode();
  // Reminders ring from Rust (a hidden webview's timers are suspended); it only needs the lead time.
  useEffect(() => {
    void api.reminderLeadSet(reminderLead).catch(() => {});
  }, [reminderLead]);
  // Notifications and the tray menu are built in Rust and follow the same language.
  useEffect(() => {
    void api.languageSet(LANGUAGE).catch(() => {});
  }, []);
  useUpdateNotice(notify, openUpdateSettings);
  useWifiProfile(hiddenTabs, setHiddenTabs);
  const [helpOpen, setHelpOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [onboardingOpen, setOnboardingOpen] = useState(false);
  const { mode, setMode } = useWindowMode();
  const setModeRef = useRef(setMode);
  setModeRef.current = setMode;
  const pickMode = (next: Parameters<typeof setMode>[0]) => void setMode(next).catch((e) => setError(errText(e)));
  const toggleFullscreen = () => pickMode(mode === "max" ? "normal" : "max");
  const { alerts, log, drop, refresh: refreshAlerts } = useAlertList(true);
  // The bell in the header is the only way in: the alerts take the whole window instead of a column beside the tabs.
  const [alertsOpen, setAlertsOpen] = useState(false);
  // The morning summary lives on Home: Rust rings it, and "ver o resumo agora" in Ajustes asks for it.
  useDayBriefEvents(status?.unlocked === true, () => changeTab("home"));
  // An auto-lock is Rust's, not a click on lock: the screen must not pop back up on the next unlock.
  useEffect(() => {
    if (!status?.unlocked) setAlertsOpen(false);
  }, [status?.unlocked]);
  useFocusSummary(status?.unlocked === true, (message) => notify({ message }));
  useEffect(() => {
    if (!status?.unlocked) return;
    const stopOverlays = preloadOverlays();
    const stopTabs = preloadTabs();
    return () => {
      stopOverlays();
      stopTabs();
    };
  }, [status?.unlocked]);
  // Set by a click on the dock: the normal window opens with that alert on top.
  const [focusId, setFocusId] = useState<string | null>(null);
  const focused = alerts.find((a) => a.id === focusId);
  useEffect(() => {
    if (mode !== "mini") return;
    setFocusId(null);
    setAlertsOpen(false);
  }, [mode]);
  // Completing from the toast changes the task outside the tab: the list needs to reread.
  const [tasksVersion, setTasksVersion] = useState(0);

  // The bar and the rows show the run; saving happens in the store, and a reload picks up the saved time.
  useEffect(() => {
    focusStore.setHandlers({
      onSaved: () => setTasksVersion((v) => v + 1),
      onError: (e) => setError(t("focus.saveFailed", { error: errText(e) })),
    });
  }, [setError]);

  useShortcuts(status?.unlocked === true, (action) => {
    if (action.type === "fullscreen") return toggleFullscreen();
    if (action.type === "privacy") return togglePrivacy();
    // The alerts screen owns the window: any other action closes it instead of acting behind it.
    if (alertsOpen) setAlertsOpen(false);
    if (action.type === "help") return setHelpOpen((v) => !v);
    if (action.type === "globalSearch") return setSearchOpen((v) => !v);
    if (action.type === "palette") return setPaletteOpen((v) => !v);
    if (helpOpen || searchOpen || paletteOpen || onboardingOpen) return;
    if (action.type === "settings") return openSettings();
    if (action.type === "tab") return tabs[action.index - 1] && changeTab(tabs[action.index - 1].id);
    if (action.type === "lock") return void lock();
    // The screen hands focus back to the bell as it unmounts: the field has to be focused after that.
    if (alertsOpen) return void setTimeout(() => focusShortcut(action.target), 0);
    focusShortcut(action.target);
  });

  // Only a fresh "criar cofre" sets justCreated; a plain unlock never shows onboarding again.
  const openVault = useCallback(
    (justCreated?: boolean) => {
      if (justCreated && !onboardingSeen()) setOnboardingOpen(true);
      void refresh();
    },
    [refresh],
  );

  const bumpTasks = useCallback(() => setTasksVersion((v) => v + 1), []);
  useAppEvents({ unlocked: status?.unlocked === true, notify, refresh, changeTab, onTasksChanged: bumpTasks, openNormal: setModeRef });

  async function lock() {
    try {
      await focusStore.stop();
      setHelpOpen(false);
      setSearchOpen(false);
      setPaletteOpen(false);
      setOnboardingOpen(false);
      setAlertsOpen(false);
      await api.lock();
    } catch (e) {
      setError(t("app.lockFailed", { error: errText(e) }));
    }
    // Locked or not, what the screen shows must be what Rust holds.
    await refresh();
  }

  const online = useOnline();
  const refreshCurrent = () => {
    if (tab === "tasks") setTasksVersion((v) => v + 1);
    if (tab === "agenda") void agenda.reload();
    refreshAlerts();
    requestRefresh(tab);
  };
  useOnReconnect(online, () => {
    void agenda.reload();
    refreshAlerts();
    requestRefresh();
  });
  // The bell opens the whole alerts window; the dock click still opens one alert on top of the normal window.
  const openAlerts = () => setAlertsOpen(true);

  // Called only while the palette is open: it reflects the agenda and privacy at that moment.
  const paletteCommands = () =>
    buildCommands({
      tabs,
      privacy,
      nextMeeting: nextMeeting(agenda.items),
      goTab: changeTab,
      focusNew: (target) => {
        changeTab(target);
        focusShortcutSoon("new", panelId(target));
      },
      searchTab: () => focusShortcut("search"),
      globalSearch: () => setSearchOpen(true),
      lock: () => void lock(),
      joinMeeting: (e) => void api.openLink(e.meet).catch((err) => setError(errText(err))),
      setSkin: applySkin,
      togglePrivacy,
      toggleFullscreen,
      copySummary: () =>
        void copyDaySummary(today, agenda.items)
          .then(() => notify({ message: t("palette.summaryCopied") }))
          .catch(() => setError(t("summary.copyFailed", { mod: MOD_KEY }))),
      refreshTab: refreshCurrent,
      help: () => setHelpOpen(true),
      hide: () => void hideWindow(),
      mini: () => pickMode("mini"),
    });

  return {
    hiddenTabs, setHiddenTabs, tabs, layout, setLayout, pinned, setPinned,
    tab, setTab, jumpQuery, setJumpQuery, jumpSeq, setJumpSeq, settingsFocus, setSettingsFocus,
    changeTab, openSettingsAt, notify, setError, status, statusError, checking, refresh,
    today, agenda, noteDraft, reminderLead, setReminderLead, privacy, togglePrivacy,
    helpOpen, setHelpOpen, searchOpen, setSearchOpen, paletteOpen, setPaletteOpen,
    onboardingOpen, setOnboardingOpen, mode, pickMode, toggleFullscreen,
    alerts, log, drop, refreshAlerts, alertsOpen, setAlertsOpen, setFocusId, focused,
    tasksVersion, setTasksVersion, lock, online, openVault, bumpTasks, paletteCommands, openAlerts,
  };
}
