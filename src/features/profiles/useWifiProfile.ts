import { useEffect, useRef } from "react";
import { api } from "../../lib/api";
import { t } from "../../i18n";
import { useToast } from "../../lib/toast";
import type { Tab } from "../../shell/TabBar";
import { useWindowVisible } from "../../lib/useWindowVisible";
import { applyProfile, applySetup, currentSetup } from "./applyProfile";
import { profileForWifi, profileStore, type Profile } from "./profiles";

const POLL_MS = 60_000;

/**
 * Watches the Wi-Fi network and, when it enters one a profile is bound to, switches to that profile once and says why,
 * with an undo. A network seen again without leaving it does nothing, so a manual change is never overridden.
 */
export function useWifiProfile(hidden: Tab[], setHidden: (next: Tab[]) => void) {
  const notify = useToast();
  const visible = useWindowVisible();
  const last = useRef<string | null>(null);
  const live = useRef({ hidden, setHidden });
  live.current = { hidden, setHidden };

  useEffect(() => {
    if (!visible) return;
    let alive = true;
    const look = async () => {
      if (profileStore.list().every((p) => p.wifi === "")) return;
      // Unlocked only in a real run; a missing answer (older test mock) keeps the watch usable.
      const vault = await api.status().catch(() => null);
      if (!alive || (vault && !vault.unlocked)) return;
      const ssid = await api.wifiCurrent().catch(() => null);
      if (!alive || ssid === last.current) return;
      last.current = ssid;
      const match: Profile | null = profileForWifi(profileStore.list(), ssid);
      if (!match || profileStore.active() === match.id) return;
      const before = await currentSetup(live.current.hidden);
      const previous = profileStore.active();
      await applyProfile(match, live.current.setHidden);
      notify({
        message: t("profiles.switched", { name: match.name, wifi: ssid ?? "" }),
        action: {
          label: t("profiles.undo"),
          run: () => {
            profileStore.setActive(previous);
            void applySetup(before, live.current.setHidden);
          },
        },
      });
    };
    void look();
    const id = setInterval(() => void look(), POLL_MS);
    return () => {
      alive = false;
      clearInterval(id);
    };
  }, [notify, visible]);
}
