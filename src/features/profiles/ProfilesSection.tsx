import { useEffect, useState } from "react";
import { api } from "../../lib/api";
import { t } from "../../i18n";
import type { Tab } from "../../shell/TabBar";
import { SettingsSection } from "../settings/SettingsSection";
import { applyProfile, saveCurrentAs } from "./applyProfile";
import { MAX_NAME, MAX_PROFILES, profileStore, useProfiles, type Profile } from "./profiles";

const FIELD = "canto-field min-h-7 !rounded-lg px-2.5 py-1 text-xs";
const BTN = "canto-hit min-h-7 rounded-lg border border-edge bg-panel px-2.5 text-xs text-muted transition-colors hover:border-line hover:bg-hover hover:text-fg disabled:opacity-45";

/** Controlled so clicking "Rede atual" reflects in the input instead of leaving a stale defaultValue. */
function WifiField({ profile, network }: { profile: Profile; network: string | null }) {
  const [draft, setDraft] = useState(profile.wifi);
  useEffect(() => {
    setDraft(profile.wifi);
  }, [profile.wifi]);

  function commit() {
    if (draft.trim() !== profile.wifi) profileStore.update(profile.id, { wifi: draft });
  }

  return (
    <div className="flex items-center gap-1.5">
      <input
        className={`${FIELD} min-w-0 flex-1`}
        aria-label={t("profiles.wifi", { name: profile.name })}
        placeholder={t("profiles.wifiPlaceholder")}
        value={draft}
        maxLength={64}
        onChange={(e) => setDraft(e.target.value)}
        onBlur={commit}
        onKeyDown={(e) => {
          if (e.key === "Enter") {
            e.preventDefault();
            commit();
            e.currentTarget.blur();
          }
        }}
      />
      {network && (
        <button
          type="button"
          className={BTN}
          aria-label={t("profiles.useNetwork", { name: profile.name, wifi: network })}
          onClick={() => {
            setDraft(network);
            profileStore.update(profile.id, { wifi: network });
          }}
        >
          {t("profiles.thisNetwork")}
        </button>
      )}
    </div>
  );
}

/** Profiles: save what is on now (tabs, skin, silence) under a name, bind it to a Wi-Fi network and switch in one click. */
export default function ProfilesSection({ hidden, onHidden, onError }: { hidden: Tab[]; onHidden: (next: Tab[]) => void; onError: (m: string) => void }) {
  const { list, active } = useProfiles();
  const [name, setName] = useState("");
  const [busy, setBusy] = useState(false);
  const [network, setNetwork] = useState<string | null>(null);

  useEffect(() => {
    let alive = true;
    api.wifiCurrent().then((n) => alive && setNetwork(n)).catch(() => {});
    return () => {
      alive = false;
    };
  }, []);

  async function save() {
    if (busy || !name.trim()) return;
    setBusy(true);
    try {
      if (await saveCurrentAs(name, hidden, "")) setName("");
      else onError(t("profiles.limit", { max: MAX_PROFILES }));
    } finally {
      setBusy(false);
    }
  }

  return (
    <SettingsSection title={t("profiles.title")}>
      <p className="text-[11px] leading-snug text-faint">{t("profiles.hint")}</p>
      {list.length === 0 && (
        <p className="rounded-xl border border-dashed border-edge bg-ink/30 px-3 py-2 text-xs text-muted">{t("profiles.empty")}</p>
      )}
      {list.length > 0 && (
        <ul className="flex flex-col gap-2">
          {list.map((p) => {
            const isActive = active === p.id;
            return (
              <li
                key={p.id}
                data-profile={p.id}
                className={`flex flex-col gap-2 rounded-xl border p-2.5 text-xs transition-colors ${
                  isActive ? "border-accent/60 bg-accent/[0.06]" : "border-edge bg-ink/40"
                }`}
              >
                <div className="flex items-center gap-2">
                  <span className="min-w-0 flex-1 truncate font-semibold text-fg">{p.name}</span>
                  {isActive && (
                    <span className="rounded-full border border-accent/60 bg-accent/15 px-2 py-0.5 text-[10px] font-medium text-accent-text">
                      {t("profiles.active")}
                    </span>
                  )}
                  <button
                    type="button"
                    className={BTN}
                    aria-label={t("profiles.apply", { name: p.name })}
                    disabled={isActive}
                    onClick={() => void applyProfile(p, onHidden)}
                  >
                    {t("profiles.use")}
                  </button>
                  <button
                    type="button"
                    className={`${BTN} hover:border-danger/60 hover:text-danger`}
                    aria-label={t("profiles.remove", { name: p.name })}
                    onClick={() => profileStore.remove(p.id)}
                  >
                    ✕
                  </button>
                </div>
                <p className="text-[11px] text-faint">
                  {t("profiles.summary", {
                    tabs: p.hidden.length === 0 ? t("profiles.allTabs") : t("profiles.hiddenTabs", { n: p.hidden.length }),
                    dnd: p.dnd ? t("profiles.silent") : t("profiles.alerts"),
                  })}
                </p>
                <WifiField profile={p} network={network} />
              </li>
            );
          })}
        </ul>
      )}
      <form
        className="flex items-center gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          void save();
        }}
      >
        <input
          className={`${FIELD} min-w-0 flex-1`}
          aria-label={t("profiles.name")}
          placeholder={t("profiles.namePlaceholder")}
          value={name}
          maxLength={MAX_NAME}
          onChange={(e) => setName(e.target.value)}
        />
        <button
          type="submit"
          className="canto-hit min-h-7 shrink-0 rounded-lg bg-accent px-3 text-xs font-semibold text-on-accent transition-opacity disabled:opacity-40"
          disabled={busy || !name.trim() || list.length >= MAX_PROFILES}
        >
          {t("profiles.save")}
        </button>
      </form>
    </SettingsSection>
  );
}
