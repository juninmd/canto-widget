import { useEffect, useId, useRef, useState } from "react";
import { api, type BiometricStatus, type UnlockEntry } from "../../lib/api";
import { AUTOLOCK_OPTIONS } from "./autolock";
import { timeAgo } from "../../lib/time";
import { useSectionError } from "./useSectionError";
import { useToast } from "../../lib/toast";
import { usePasswordless } from "../../lib/passwordless";
import ChangePassword from "./ChangePassword";
import RemovePassword from "./RemovePassword";
import { LOCALE, t } from "../../i18n";
import { SettingsSection } from "./SettingsSection";
import { Row, RowGroup, SwitchRow } from "./controls";

const METHOD_LABEL: Record<UnlockEntry["method"], string> = {
  password: t("settings.security.method.password"),
  windows_hello: "Windows Hello",
  touch_id: "Touch ID",
};

/** Master password change or removal, auto-lock timeout, unlock history and, where the system offers it, biometric unlock. */
export default function SecuritySection({ onError }: { onError: (m: string) => void }) {
  const [bio, setBio] = useState<BiometricStatus | null>(null);
  const [autolock, setAutolock] = useState<number | null>(null);
  const [history, setHistory] = useState<UnlockEntry[]>([]);
  const [busy, setBusy] = useState(false);
  const autolockTurn = useRef(0);
  const autolockId = useId();
  const passwordless = usePasswordless();
  const notify = useToast();
  const { error, fail, clear } = useSectionError(onError);

  const reload = () =>
    api
      .biometricStatus()
      .then(setBio)
      .catch(() => setBio(null));

  useEffect(() => {
    void reload();
    api.autolockGet().then(setAutolock).catch(() => setAutolock(null));
    api
      .unlockHistory()
      .then((h) => setHistory(h ?? []))
      .catch(() => setHistory([]));
  }, []);

  async function changeAutolock(minutes: number) {
    clear();
    setAutolock(minutes);
    const mine = ++autolockTurn.current;
    try {
      await api.autolockSet(minutes);
    } catch (e) {
      fail(e);
      if (mine === autolockTurn.current) await api.autolockGet().then(setAutolock).catch(() => {});
    }
  }

  async function toggle(enable: boolean) {
    if (busy || !bio) return;
    const name = bio.name;
    setBusy(true);
    clear();
    try {
      await (enable ? api.biometricEnable() : api.biometricDisable());
      notify({
        message: enable
          ? t("settings.security.biometricOn", { name })
          : t("settings.security.biometricOff", { name }),
      });
    } catch (e) {
      fail(e);
    } finally {
      await reload();
      setBusy(false);
    }
  }

  return (
    <SettingsSection title={t("settings.security.title")} error={error}>
      {passwordless && (
        <p className="rounded-lg border border-warn/35 bg-warn/10 px-2.5 py-1.5 text-xs leading-relaxed text-warn">{t("settings.noPassword.active")}</p>
      )}
      <div className="flex flex-col gap-2">
        <ChangePassword key={String(passwordless)} creating={passwordless === true} onChanged={() => void reload()} />
        {passwordless === false && <RemovePassword onChanged={() => void reload()} />}
      </div>
      {!passwordless && (autolock !== null || bio?.available) && (
        <RowGroup>
          {autolock !== null && (
            <Row label={t("settings.security.autolock")} htmlFor={autolockId}>
              <select
                id={autolockId}
                value={autolock}
                onChange={(e) => void changeAutolock(Number(e.target.value))}
                className="canto-select max-w-[180px]"
              >
                {AUTOLOCK_OPTIONS.map((m) => (
                  <option key={m} value={m}>
                    {m === 0 ? t("settings.security.autolockNever") : t("settings.security.autolockOption", { min: m })}
                  </option>
                ))}
              </select>
            </Row>
          )}
          {bio?.available && (
            <SwitchRow
              checked={bio.enabled}
              disabled={busy}
              onChange={(next) => void toggle(next)}
              label={t("settings.security.biometric", { name: bio.name })}
              hint={t("settings.security.biometricNote")}
            />
          )}
        </RowGroup>
      )}
      {history.length > 0 && (
        <details className="rounded-xl border border-edge bg-ink/40 px-3 py-2 text-xs text-muted">
          <summary className="cursor-pointer font-medium text-fg">{t("settings.security.history")}</summary>
          <ul className="mt-2 flex flex-col gap-1 border-t border-edge/70 pt-2 text-[11px] text-faint">
            {[...history]
              .reverse()
              .slice(0, 10)
              .map((e, i) => (
                <li key={`${e.at}-${i}`} title={new Date(e.at).toLocaleString(LOCALE)} className="flex items-center justify-between gap-2">
                  <span className={e.ok === false ? "text-danger" : "text-muted"}>
                    {e.ok === false
                      ? t("settings.security.methodFailed", { method: METHOD_LABEL[e.method] ?? e.method })
                      : (METHOD_LABEL[e.method] ?? e.method)}
                  </span>
                  <span className="shrink-0 text-faint">— {timeAgo(e.at)}</span>
                </li>
              ))}
          </ul>
        </details>
      )}
    </SettingsSection>
  );
}
