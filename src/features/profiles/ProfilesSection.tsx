import { useEffect, useState } from "react";
import { api } from "../../lib/api";
import { t } from "../../i18n";
import type { Tab } from "../../shell/TabBar";
import { SettingsSection } from "../settings/SettingsSection";
import { applyProfile, saveCurrentAs } from "./applyProfile";
import { MAX_NAME, MAX_PROFILES, profileStore, useProfiles } from "./profiles";

const FIELD = "min-h-7 rounded-lg border border-edge bg-ink px-2 text-xs text-fg";
const BTN = "canto-hit min-h-7 rounded-lg border border-edge px-2 text-xs text-muted hover:bg-hover hover:text-fg disabled:opacity-50";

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
      <p className="text-[11px] text-faint">{t("profiles.hint")}</p>
      {list.length === 0 && <p className="text-xs text-muted">{t("profiles.empty")}</p>}
      <ul className="flex flex-col gap-1.5">
        {list.map((p) => (
          <li key={p.id} data-profile={p.id} className="flex flex-col gap-1.5 rounded-xl border border-edge bg-ink/40 p-2 text-xs">
            <div className="flex items-center gap-2">
              <span className="min-w-0 flex-1 truncate font-medium text-fg">{p.name}</span>
              {active === p.id && <span className="rounded-full border border-accent px-1.5 text-[10px] text-accent-text">{t("profiles.active")}</span>}
              <button type="button" className={BTN} aria-label={t("profiles.apply", { name: p.name })} disabled={active === p.id} onClick={() => void applyProfile(p, onHidden)}>
                {t("profiles.use")}
              </button>
              <button type="button" className={BTN} aria-label={t("profiles.remove", { name: p.name })} onClick={() => profileStore.remove(p.id)}>
                ✕
              </button>
            </div>
            <p className="text-[11px] text-faint">{t("profiles.summary", { tabs: p.hidden.length === 0 ? t("profiles.allTabs") : t("profiles.hiddenTabs", { n: p.hidden.length }), dnd: p.dnd ? t("profiles.silent") : t("profiles.alerts") })}</p>
            <div className="flex items-center gap-1.5">
              <input
                className={`${FIELD} min-w-0 flex-1`}
                aria-label={t("profiles.wifi", { name: p.name })}
                placeholder={t("profiles.wifiPlaceholder")}
                defaultValue={p.wifi}
                maxLength={64}
                onBlur={(e) => profileStore.update(p.id, { wifi: e.target.value })}
              />
              {network && (
                <button type="button" className={BTN} aria-label={t("profiles.useNetwork", { name: p.name, wifi: network })} onClick={() => profileStore.update(p.id, { wifi: network })}>
                  {t("profiles.thisNetwork")}
                </button>
              )}
            </div>
          </li>
        ))}
      </ul>
      <form
        className="flex items-center gap-1.5"
        onSubmit={(e) => {
          e.preventDefault();
          void save();
        }}
      >
        <input className={`${FIELD} min-w-0 flex-1`} aria-label={t("profiles.name")} placeholder={t("profiles.namePlaceholder")} value={name} maxLength={MAX_NAME} onChange={(e) => setName(e.target.value)} />
        <button type="submit" className={BTN} disabled={busy || !name.trim() || list.length >= MAX_PROFILES}>
          {t("profiles.save")}
        </button>
      </form>
    </SettingsSection>
  );
}
