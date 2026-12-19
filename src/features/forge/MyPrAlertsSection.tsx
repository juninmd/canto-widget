import { useEffect, useRef, useState } from "react";
import { api, type MyPrAlerts } from "../../lib/api";
import { useGithubConnected } from "./useGithubConnected";
import { useSectionError } from "../settings/useSectionError";
import { t } from "../../i18n";
import { SettingsSection } from "../settings/SettingsSection";
import { CheckRow, RowGroup } from "../settings/controls";

const HOURS = [24, 48, 72];

/** Switches for the pop-ups Rust rings about the user's own PRs: failing CI and PRs nobody reviewed. */
export default function MyPrAlertsSection({ onError }: { onError: (m: string) => void }) {
  const [cfg, setCfg] = useState<MyPrAlerts | null>(null);
  // Latest config including unsaved switches, so overlapping saves each carry all earlier changes.
  const latest = useRef<MyPrAlerts | null>(null);
  const inFlight = useRef(0);
  const connected = useGithubConnected();
  const { error, fail, clear } = useSectionError(onError);

  const apply = (c: MyPrAlerts) => {
    latest.current = c;
    setCfg(c);
  };
  const load = () => api.myPrAlertsGet().then(apply, fail);

  useEffect(() => {
    void load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function change(patch: Partial<MyPrAlerts>) {
    if (!latest.current) return;
    clear();
    const next = { ...latest.current, ...patch };
    latest.current = next;
    inFlight.current += 1;
    try {
      const saved = await api.myPrAlertsSet(next);
      if (--inFlight.current === 0) apply(saved);
    } catch (e) {
      fail(e);
      if (--inFlight.current === 0) await load();
    }
  }

  const own = [
    ["reviews", "settings.myPrAlerts.reviews"],
    ["merge_state", "settings.myPrAlerts.mergeState"],
    ["comments", "settings.myPrAlerts.comments"],
    ["assigned", "settings.myPrAlerts.assigned"],
    ["others_prs", "settings.myPrAlerts.othersPrs"],
    ["replies", "settings.myPrAlerts.replies"],
  ] as const;

  return (
    <SettingsSection title={t("settings.myPrAlerts.title")} error={error}>
      <RowGroup>
        <CheckRow
          checked={cfg?.ci ?? false}
          disabled={!cfg}
          onChange={(ci) => void change({ ci })}
          label={t("settings.myPrAlerts.ci")}
        />
        <CheckRow
          checked={cfg?.stalled ?? false}
          disabled={!cfg}
          onChange={(stalled) => void change({ stalled })}
          label={t("settings.myPrAlerts.stalled")}
          trailing={
            <select
              aria-label={t("settings.myPrAlerts.stalled")}
              value={cfg?.stalled_hours ?? 48}
              disabled={!cfg?.stalled}
              onChange={(e) => void change({ stalled_hours: Number(e.target.value) })}
              className="canto-select"
            >
              {(cfg && !HOURS.includes(cfg.stalled_hours) ? [...HOURS, cfg.stalled_hours] : HOURS).map((h) => (
                <option key={h} value={h}>
                  {t("settings.myPrAlerts.hours", { h })}
                </option>
              ))}
            </select>
          }
        />
      </RowGroup>
      <p className="text-[11px] leading-snug text-faint">{t("settings.myPrAlerts.hint")}</p>
      <RowGroup>
        {own.map(([key, label]) => (
          <CheckRow
            key={key}
            checked={cfg?.[key] ?? false}
            disabled={!cfg}
            onChange={(on) => void change({ [key]: on })}
            label={t(label)}
          />
        ))}
      </RowGroup>
      <p className="text-[11px] leading-snug text-faint">{t("settings.myPrAlerts.ownHint")}</p>
      <RowGroup>
        <CheckRow
          checked={cfg?.mentions ?? false}
          disabled={!cfg}
          onChange={(mentions) => void change({ mentions })}
          label={t("settings.myPrAlerts.mentions")}
          hint={t("settings.myPrAlerts.mentionsHint")}
        />
        <CheckRow
          checked={cfg?.team_mentions ?? false}
          disabled={!cfg}
          onChange={(team_mentions) => void change({ team_mentions })}
          label={t("settings.myPrAlerts.teamMentions")}
          hint={t("settings.myPrAlerts.teamMentionsHint")}
        />
      </RowGroup>
      {connected === false && (
        <p role="status" className="text-[11px] text-accent-text">
          {t("settings.githubHint")}
        </p>
      )}
    </SettingsSection>
  );
}
