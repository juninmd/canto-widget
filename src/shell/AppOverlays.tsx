import { Suspense } from "react";
import type { AgendaItem, ResolvedAlert } from "../lib/api";
import { errText } from "../lib/api";
import type { PaletteCommand } from "./palette";
import type { Tab } from "./TabBar";
import { CommandPalette, GlobalSearch, NotificationsPanel, Onboarding, ShortcutsHelp } from "./lazyOverlays";
import { markOnboardingSeen } from "./onboardingSeen";

type Props = {
  unlocked: boolean;
  helpOpen: boolean;
  onHelpClose: () => void;
  onboardingOpen: boolean;
  onOnboardingClose: () => void;
  searchOpen: boolean;
  onSearchClose: () => void;
  today: string;
  privacy: boolean;
  agenda: AgendaItem[];
  onSearchNavigate: (target: Tab | "transcripts", query: string) => void;
  alertsOpen: boolean;
  alerts: AgendaItem[];
  log: ResolvedAlert[];
  onGone: (id: string) => void;
  onRefreshAlerts: () => void;
  onCompleted: () => void;
  onOpenModels: () => void;
  onAlertsClose: () => void;
  paletteOpen: boolean;
  commands: () => PaletteCommand[];
  onPaletteClose: () => void;
  onError: (message: string) => void;
};

/** The lazy overlays above the shell: help, onboarding, search, alerts and the command palette. */
export default function AppOverlays(p: Props) {
  return (
    <Suspense fallback={null}>
      {p.helpOpen && p.unlocked && <ShortcutsHelp onClose={p.onHelpClose} />}
      {p.onboardingOpen && p.unlocked && (
        <Onboarding
          onClose={() => {
            markOnboardingSeen();
            p.onOnboardingClose();
          }}
        />
      )}
      {p.searchOpen && p.unlocked && (
        <GlobalSearch
          today={p.today}
          privacy={p.privacy}
          agenda={p.agenda}
          onError={p.onError}
          onClose={p.onSearchClose}
          onNavigate={p.onSearchNavigate}
        />
      )}
      {p.alertsOpen && p.unlocked && (
        <NotificationsPanel
          alerts={p.alerts}
          log={p.log}
          onGone={p.onGone}
          onRefresh={p.onRefreshAlerts}
          onCompleted={p.onCompleted}
          onOpenModels={p.onOpenModels}
          onClose={p.onAlertsClose}
        />
      )}
      {p.paletteOpen && p.unlocked && (
        <CommandPalette
          commands={p.commands()}
          onClose={p.onPaletteClose}
          onRun={(cmd) => {
            p.onPaletteClose();
            // Runs after the palette unmounts and hands focus back, so a focused field keeps it.
            setTimeout(() => void Promise.resolve().then(() => cmd.run()).catch((e) => p.onError(errText(e))), 0);
          }}
        />
      )}
    </Suspense>
  );
}
