import { useEffect, useState } from "react";
import { backupAge, markExported, readLastExport } from "./backupReminder";
import { api, type BackupCopy } from "../../lib/api";
import { LOCALE } from "../../i18n";
import { useSectionError } from "./useSectionError";
import { t } from "../../i18n";
import { usePasswordless } from "../../lib/passwordless";
import { SettingsSection } from "./SettingsSection";

export default function BackupSection({ onError }: { onError: (m: string) => void }) {
  const [busy, setBusy] = useState("");
  const [info, setInfo] = useState("");
  const { error, fail, clear } = useSectionError(onError);
  const [lastExport, setLastExport] = useState(readLastExport);
  const age = backupAge(lastExport);
  const passwordless = usePasswordless();
  const [copies, setCopies] = useState<BackupCopy[]>([]);
  const reloadCopies = () =>
    api
      .backupList()
      .then((c) => setCopies(c ?? []))
      .catch(() => setCopies([]));
  useEffect(() => {
    void reloadCopies();
  }, []);

  // `fn` returns "" when the user cancels the dialog: cancelling is neither error nor success.
  async function run(label: string, fn: () => Promise<string>) {
    setBusy(label);
    setInfo("");
    clear();
    try {
      setInfo(await fn());
    } catch (e) {
      fail(e);
    } finally {
      setBusy("");
    }
  }

  const doExport = async () => {
    const where = await api.backupExport();
    if (where) {
      markExported();
      setLastExport(readLastExport());
    }
    return where ? t("settings.backup.saved", { path: where }) : "";
  };

  const doImport = async () => {
    const r = await api.backupImport();
    void reloadCopies();
    return r ? t("settings.backup.merged", { tasks: r.tasks, notes: r.notes }) : "";
  };

  const doRestore = (name: string) => async () => {
    const r = await api.backupRestore(name);
    void reloadCopies();
    return t("settings.backup.restored", { tasks: r.tasks, notes: r.notes });
  };

  const copyLabel = (c: BackupCopy) =>
    c.kind === "daily"
      ? t("settings.backup.copyDaily", { day: c.day })
      : t("settings.backup.copyImport", { when: new Date(c.at ?? 0).toLocaleString(LOCALE) });

  return (
    <SettingsSection title={t("settings.backup.title")} error={error}>
      <p className="text-xs leading-relaxed text-muted">
        {t("settings.backup.hint.before")} <code className="rounded bg-ink/80 px-1 py-0.5 text-[11px] text-fg">.canto</code> {t("settings.backup.hint.middle")}{" "}
        <span className="font-medium text-fg">{t("settings.backup.hint.emphasis")}</span> {t("settings.backup.hint.after")}
      </p>
      <div className="flex gap-2">
        <button
          type="button"
          disabled={busy !== "" || passwordless === true}
          onClick={() => run("exp", doExport)}
          className="canto-hit flex-1 rounded-lg bg-accent px-3 py-1.5 text-xs font-semibold text-on-accent disabled:opacity-40"
        >
          {busy === "exp" ? t("settings.backup.exporting") : t("settings.backup.export")}
        </button>
        <button
          type="button"
          disabled={busy !== ""}
          onClick={() => run("imp", doImport)}
          className="canto-hit flex-1 rounded-lg border border-edge bg-panel px-3 py-1.5 text-xs font-medium text-fg transition-colors hover:border-line hover:bg-hover disabled:opacity-40"
        >
          {busy === "imp" ? t("settings.backup.importing") : t("settings.backup.import")}
        </button>
      </div>
      <p
        role={age.kind === "ok" && !passwordless ? undefined : "status"}
        className={`rounded-lg border px-2.5 py-1.5 text-[11px] leading-snug ${
          age.kind === "ok" && !passwordless ? "border-edge bg-ink/35 text-faint" : "border-warn/35 bg-warn/10 text-warn"
        }`}
      >
        {passwordless ? t("settings.noPassword.backup") : age.kind === "never" ? t("settings.backup.never") : t(age.kind === "stale" ? "settings.backup.stale" : "settings.backup.last", { days: age.days })}
      </p>
      <p className="text-[11px] leading-snug text-faint">{t("settings.backup.auto")}</p>
      {copies.length > 0 && (
        <details className="rounded-xl border border-edge bg-ink/40 px-3 py-2 text-xs text-muted">
          <summary className="cursor-pointer font-medium text-fg">{t("settings.backup.copies")}</summary>
          <ul className="mt-2 flex flex-col gap-1.5 border-t border-edge/70 pt-2">
            {copies.map((c) => (
              <li key={c.name} className="flex items-center gap-2 text-[11px] text-faint">
                <span className="flex-1 text-muted">{copyLabel(c)}</span>
                <button
                  type="button"
                  disabled={busy !== ""}
                  aria-label={`${t("settings.backup.restore")} — ${copyLabel(c)}`}
                  onClick={() => run("res", doRestore(c.name))}
                  className="canto-hit rounded-md border border-edge bg-panel px-2 py-0.5 text-fg transition-colors hover:border-line hover:bg-hover disabled:opacity-40"
                >
                  {t("settings.backup.restore")}
                </button>
              </li>
            ))}
          </ul>
          <p className="mt-2 text-[11px] leading-snug text-faint">{t("settings.backup.restoreHint")}</p>
        </details>
      )}
      {info && <p className="break-all text-[11px] text-accent-text">{info}</p>}
    </SettingsSection>
  );
}
