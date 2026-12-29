import { useEffect, useId, useState } from "react";
import { listen } from "@tauri-apps/api/event";
import { api, errText, UPDATE_PROGRESS_EVENT, type UpdateFailure, type UpdateInfo, type UpdateProgress } from "../../lib/api";
import { LOCALE, t } from "../../i18n";
import { plainNotes } from "../../lib/releaseNotes";
import { UPDATE_NOTICE_OPTIONS, setUpdateNoticeHours, useUpdateNoticeHours, type UpdateNoticeHours } from "../../shell/updateNoticePref";
import { SettingsSection } from "./SettingsSection";
import { Row, RowGroup } from "./controls";
import Mascot from "../canary/Mascot";

function formatDate(iso: string): string {
  const m = iso.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (!m) return iso;
  return new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3])).toLocaleDateString(LOCALE, {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });
}

function percent(p: UpdateProgress | null): string {
  if (!p) return "";
  return p.total ? ` ${Math.min(100, Math.round((p.downloaded / p.total) * 100))}%` : "";
}

/** The backend rejects with `{ kind, detail }`; anything else (a plain string, a crash) is shown as it is. */
function asFailure(e: unknown): UpdateFailure {
  if (typeof e === "object" && e !== null && "kind" in e && "detail" in e) return e as UpdateFailure;
  return { kind: "other", detail: errText(e) };
}

export default function UpdateSection() {
  const noticeHours = useUpdateNoticeHours();
  const noticeId = useId();
  const [info, setInfo] = useState<UpdateInfo | null>(null);
  const [failure, setFailure] = useState<{ phase: "check" | "install"; why: UpdateFailure } | null>(null);
  // One opt-in covers a single update flow: any plain "check now" goes back to validating the certificate.
  const [insecure, setInsecure] = useState(false);
  const [checking, setChecking] = useState(false);
  const [installing, setInstalling] = useState(false);
  const [progress, setProgress] = useState<UpdateProgress | null>(null);

  async function check(skipCertificate = false) {
    setChecking(true);
    setFailure(null);
    setInsecure(skipCertificate);
    try {
      setInfo(await api.updateCheck(skipCertificate));
    } catch (e) {
      setFailure({ phase: "check", why: asFailure(e) });
    } finally {
      setChecking(false);
    }
  }

  useEffect(() => {
    void check();
  }, []);

  useEffect(() => {
    if (!installing) return;
    const stop = listen<UpdateProgress>(UPDATE_PROGRESS_EVENT, (e) => setProgress(e.payload));
    return () => {
      void stop.then((f) => f());
    };
  }, [installing]);

  async function install(skipCertificate = insecure) {
    setInstalling(true);
    setFailure(null);
    setInsecure(skipCertificate);
    try {
      await api.updateInstall(skipCertificate);
    } catch (e) {
      setFailure({ phase: "install", why: asFailure(e) });
      setInstalling(false);
      setProgress(null);
    }
  }

  return (
    <SettingsSection id="updates-title" title={t("update.title")}>
      <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1.5 rounded-xl border border-edge bg-ink/40 px-3 py-2.5 text-xs">
        <dt className="text-muted">{t("update.current")}</dt>
        <dd className="font-mono text-fg">{info?.current ?? "…"}</dd>
        <dt className="text-muted">{t("update.latest")}</dt>
        <dd className="font-mono text-fg">
          {info ? info.latest : checking ? t("update.checking") : "—"}
          {info?.date && <span className="font-sans text-faint"> · {formatDate(info.date)}</span>}
        </dd>
      </dl>
      {failure && (
        <div role="alert" className="flex flex-col gap-1.5 rounded-xl border border-danger/35 bg-danger/10 p-2.5 text-[11px]">
          <p className="text-danger">
            {t(failure.phase === "check" ? "update.checkFailed" : "update.installFailed", { error: t(`update.fail.${failure.why.kind}`) })}
          </p>
          {failure.why.detail && (
            <details className="text-faint">
              <summary className="cursor-pointer">{t("update.fail.details")}</summary>
              <p className="mt-1 break-words font-mono">{failure.why.detail}</p>
            </details>
          )}
          {failure.why.kind === "certificate" && (
            <div className="flex flex-col gap-1.5 rounded-lg border border-danger/45 bg-panel/60 p-2">
              <p className="text-muted">{t("update.insecure.warning")}</p>
              <button
                type="button"
                onClick={() => void (failure.phase === "check" ? check(true) : install(true))}
                disabled={checking || installing}
                className="canto-hit self-start rounded-lg border border-edge bg-panel px-3 py-1.5 text-xs font-medium text-fg transition-colors hover:border-line hover:bg-hover disabled:opacity-60"
              >
                {t("update.insecure.retry")}
              </button>
            </div>
          )}
        </div>
      )}
      {info && !info.available && !failure && <p className="text-[11px] text-faint">{t("update.upToDate")}</p>}
      {info?.available && (
        <div className="flex flex-col gap-2 rounded-xl border border-accent/60 bg-accent/[0.06] p-3">
          <Mascot mood="letter" says="mascot.update" />
          {info.notes && <p className="line-clamp-8 whitespace-pre-line text-[11px] leading-relaxed text-muted">{plainNotes(info.notes)}</p>}
          <button
            type="button"
            onClick={() => void install()}
            disabled={installing}
            className="canto-hit rounded-lg bg-accent px-3 py-1.5 text-xs font-semibold text-on-accent disabled:opacity-70"
          >
            {installing ? t("update.downloading", { percent: percent(progress) }) : t("update.install", { version: info.latest })}
          </button>
          <p role="status" className="text-[11px] text-faint">
            {installing ? t("update.installingNote") : t("update.signatureNote")}
          </p>
          {insecure && <p className="text-[11px] text-danger">{t("update.insecure.note")}</p>}
        </div>
      )}
      <button
        type="button"
        onClick={() => void check(false)}
        disabled={checking || installing}
        className="canto-hit self-start rounded-lg border border-edge bg-panel px-3 py-1.5 text-xs font-medium text-fg transition-colors hover:border-line hover:bg-hover disabled:opacity-60"
      >
        {checking ? t("update.checking") : t("update.checkNow")}
      </button>
      <RowGroup>
        <Row label={t("update.notify.label")} hint={t("update.notify.hint")} htmlFor={noticeId}>
          <select
            id={noticeId}
            value={noticeHours}
            onChange={(e) => setUpdateNoticeHours(Number(e.target.value) as UpdateNoticeHours)}
            className="canto-select"
          >
            {UPDATE_NOTICE_OPTIONS.map((h) => (
              <option key={h} value={h}>
                {h === 0 ? t("update.notify.off") : t("update.notify.every", { hours: h })}
              </option>
            ))}
          </select>
        </Row>
      </RowGroup>
    </SettingsSection>
  );
}
