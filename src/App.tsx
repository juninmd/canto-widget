import { IS_MOBILE } from "./lib/platform";
import { saveView } from "./features/agenda/agendaView";
import { useCantoController } from "./shell/useCantoController";
import { ToastProvider } from "./lib/toast";
import Lock from "./shell/Lock";
import TabDock from "./shell/TabDock";
import TabBar, { panelId } from "./shell/TabBar";
import TabRail from "./shell/TabRail";
import MobileNav from "./shell/MobileNav";
import FocusBar from "./features/tasks/FocusBar";
import AppHeader from "./shell/AppHeader";
import ErrorBanner from "./components/ErrorBanner";
import Skeleton from "./components/Skeleton";
import TabContent from "./shell/TabContent";
import MiniRail from "./shell/MiniRail";
import FocusedAlert from "./features/alerts/FocusedAlert";
import AppOverlays from "./shell/AppOverlays";
import { t } from "./i18n";

export default function App() {
  return (
    <ToastProvider>
      <Canto />
    </ToastProvider>
  );
}

function Canto() {
  const c = useCantoController();
  if (c.mode === "mini") {
    return (
      <MiniRail
        alerts={c.alerts}
        mode={c.mode}
        onOpen={(id) => {
          c.setFocusId(id);
          c.pickMode("normal");
        }}
        onMode={c.pickMode}
      />
    );
  }

  return (
    <div
      data-window-shell=""
      className={`relative flex flex-col overflow-hidden text-fg ${
        IS_MOBILE
          ? "h-dvh bg-panel pb-[env(safe-area-inset-bottom)] pl-[env(safe-area-inset-left)] pr-[env(safe-area-inset-right)] pt-[env(safe-area-inset-top)]"
          : `h-screen bg-panel/95 backdrop-blur ${c.mode === "max" ? "" : "rounded-2xl border border-edge shadow-2xl"}`
      }`}
    >
      <AppOverlays
        unlocked={c.status?.unlocked === true}
        helpOpen={c.helpOpen}
        onHelpClose={() => c.setHelpOpen(false)}
        onboardingOpen={c.onboardingOpen}
        onOnboardingClose={() => c.setOnboardingOpen(false)}
        searchOpen={c.searchOpen}
        onSearchClose={() => c.setSearchOpen(false)}
        today={c.today}
        privacy={c.privacy}
        agenda={c.agenda.items}
        onError={c.setError}
        onSearchNavigate={(target, q) => {
          const destination = target === "transcripts" ? "agenda" : target;
          if (destination === "agenda") saveView(target === "transcripts" ? "meetings" : "today");
          c.setJumpQuery(target === "agenda" ? "" : q);
          c.setJumpSeq((n) => n + 1);
          c.setSettingsFocus(null);
          c.setTab(destination);
          c.setSearchOpen(false);
        }}
        alertsOpen={c.alertsOpen}
        alerts={c.alerts}
        log={c.log}
        onGone={c.drop}
        onRefreshAlerts={c.refreshAlerts}
        onCompleted={() => c.setTasksVersion((v) => v + 1)}
        onOpenModels={() => {
          c.setAlertsOpen(false);
          c.changeTab("models");
        }}
        onAlertsClose={() => c.setAlertsOpen(false)}
        paletteOpen={c.paletteOpen}
        commands={c.paletteCommands}
        onPaletteClose={() => c.setPaletteOpen(false)}
      />
      <AppHeader
        unlocked={c.status?.unlocked === true}
        online={c.online}
        privacy={c.privacy}
        mode={c.mode}
        pending={c.alerts.length}
        onBell={c.openAlerts}
        onHelp={() => c.setHelpOpen(true)}
        onSearch={() => c.setSearchOpen(true)}
        onLock={() => void c.lock()}
        onTogglePrivacy={c.togglePrivacy}
        onPickMode={c.pickMode}
        onToggleFullscreen={c.toggleFullscreen}
        onError={c.setError}
      />

      {!c.status ? (
        <div className="flex-1 p-3">
          {c.statusError ? (
            <ErrorBanner message={t("common.loadFailed", { error: c.statusError })} busy={c.checking} onRetry={() => void c.refresh()} />
          ) : (
            <Skeleton label={t("app.statusLoading")} />
          )}
        </div>
      ) : !c.status.unlocked ? (
        <Lock exists={c.status.exists} onOpen={c.openVault} />
      ) : (
        <div className={`flex min-h-0 min-w-0 flex-1 ${c.layout === "vertical" && !IS_MOBILE ? "flex-row" : "flex-col"}`}>
          {IS_MOBILE || c.layout === "dock" ? null : c.layout === "vertical" ? (
            <TabRail current={c.tab} onChange={c.changeTab} tabs={c.tabs} pinned={c.pinned} onPinned={c.setPinned} />
          ) : (
            <TabBar current={c.tab} onChange={c.changeTab} tabs={c.tabs} />
          )}
          <div className="flex min-h-0 min-w-0 flex-1 flex-col">
            {c.focused && (
              <FocusedAlert
                event={c.focused}
                onGone={c.drop}
                onSettled={c.refreshAlerts}
                onCompleted={() => c.setTasksVersion((v) => v + 1)}
                onOpenModels={() => c.changeTab("models")}
              />
            )}
            <main
              id={panelId(c.tab)}
              key={c.tab}
              role="tabpanel"
              aria-labelledby={`aba-${c.tab}`}
              className="min-h-0 flex-1 p-3 motion-safe:animate-aba motion-reduce:animate-fade"
            >
              <TabContent
                tab={c.tab}
                today={c.today}
                tasksVersion={c.tasksVersion}
                agenda={c.agenda}
                noteDraft={c.noteDraft}
                privacy={c.privacy}
                jumpQuery={c.jumpQuery}
                jumpSeq={c.jumpSeq}
                settingsFocus={c.settingsFocus}
                settings={{
                  hiddenTabs: c.hiddenTabs,
                  onHiddenTabs: c.setHiddenTabs,
                  layout: c.layout,
                  onLayout: c.setLayout,
                  pinned: c.pinned,
                  onPinned: c.setPinned,
                  reminderLead: c.reminderLead,
                  onReminderLead: c.setReminderLead,
                }}
                onError={c.setError}
                onNotice={(message) => c.notify({ message })}
                onTasksChanged={c.bumpTasks}
                onChangeTab={c.changeTab}
                onOpenSettingsAt={c.openSettingsAt}
                onShowShortcuts={() => c.setHelpOpen(true)}
              />
            </main>
            <FocusBar onDone={() => c.setTasksVersion((v) => v + 1)} onError={c.setError} />
          </div>
          {IS_MOBILE && <MobileNav current={c.tab} onChange={c.changeTab} tabs={c.tabs} />}
          {!IS_MOBILE && c.layout === "dock" && <TabDock current={c.tab} onChange={c.changeTab} tabs={c.tabs} />}
        </div>
      )}
    </div>
  );
}
