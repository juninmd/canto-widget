import { useEffect, useRef, useState } from "react";
import { api, errText, type DeviceCode } from "../../lib/api";
import { t } from "../../i18n";
import ErrorBanner from "../../components/ErrorBanner";
import { Panel } from "./ForgeBits";

const FIELD = "canto-field w-full px-3 py-2 text-sm";
const TOKEN_URL = "https://github.com/settings/personal-access-tokens/new";

/** Two doors: personal token always; device flow only when the build ships a GitHub App. */
export default function GithubConnect({ device, onConnected }: { device: boolean; onConnected: () => void }) {
  const [token, setToken] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [deviceCode, setDeviceCode] = useState<DeviceCode | null>(null);
  const [copied, setCopied] = useState(false);
  const mounted = useRef(true);
  const retry = useRef<(() => void) | null>(null);

  // Leaving the tab mid device-flow can't leave Rust polling GitHub.
  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
      void api.githubDeviceCancel().catch(() => {});
    };
  }, []);

  const fail = (e: unknown, again?: () => void) => {
    retry.current = again ?? null;
    setError(errText(e));
  };

  async function submitToken() {
    setError("");
    setBusy(true);
    try {
      await api.githubSaveToken(token);
      setToken("");
      onConnected();
    } catch (e) {
      fail(e, () => void submitToken());
    } finally {
      setBusy(false);
    }
  }

  async function signInWithApp() {
    setError("");
    setBusy(true);
    try {
      const d = await api.githubDeviceStart();
      setDeviceCode(d);
      void api.openLink(d.url).catch((e) => mounted.current && fail(e, () => openPage(d.url)));
      await api.githubDeviceFinish();
      if (mounted.current) onConnected();
    } catch (e) {
      if (mounted.current) fail(e, () => void signInWithApp());
    } finally {
      if (mounted.current) {
        setDeviceCode(null);
        setBusy(false);
      }
    }
  }

  const openPage = (url: string) => void api.openLink(url).catch((e) => fail(e, () => openPage(url)));

  async function copyCode(code: string) {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  }

  if (deviceCode) {
    return (
      <Panel className="gap-2.5 text-xs text-muted">
        <h2 className="m-0 text-sm font-semibold text-fg">GitHub</h2>
        <p className="m-0">{t("github.deviceIntro")}</p>
        <p className="m-0 select-text text-center font-mono text-2xl font-semibold tracking-widest text-fg" aria-label={t("github.deviceCodeLabel")}>
          {deviceCode.user_code}
        </p>
        <p role="status" className="sr-only">
          {copied ? t("github.codeCopied") : t("github.codeAnnounce", { code: deviceCode.user_code.split("").join(" ") })}
        </p>
        <button type="button" onClick={() => void copyCode(deviceCode.user_code)} className="canto-hit min-h-7 rounded-lg border border-edge bg-ink/40 px-3 text-fg hover:border-line hover:bg-hover active:bg-active">
          {copied ? t("github.codeCopied") : t("github.copyCode")}
        </button>
        <button type="button" onClick={() => openPage(deviceCode.url)} className="canto-hit min-h-7 rounded-lg border border-edge bg-ink/40 px-3 text-fg hover:border-line hover:bg-hover active:bg-active">
          {t("github.openUrl", { url: deviceCode.url.replace("https://", "") })}
        </button>
        <button type="button" onClick={() => void api.githubDeviceCancel().catch(() => {})} className="canto-hit min-h-7 self-center rounded-md px-1.5 hover:bg-hover active:bg-active">
          {t("github.cancel")}
        </button>
        {error && <ErrorBanner message={error} onRetry={() => retry.current?.()} busy={busy} />}
      </Panel>
    );
  }

  return (
    <Panel className="gap-3 text-xs text-muted">
      <h2 className="m-0 text-sm font-semibold text-fg">GitHub</h2>
      <p className="m-0">{t("github.intro")}</p>
      {device && (
        <button type="button" onClick={() => void signInWithApp()} disabled={busy} className="canto-hit min-h-8 rounded-lg bg-accent px-3 font-semibold text-on-accent disabled:opacity-40">
          {t("github.signIn")}
        </button>
      )}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          void submitToken();
        }}
        className="flex flex-col gap-2"
      >
        <label htmlFor="github-token" className="text-fg">
          {device ? t("github.orPasteToken") : t("github.tokenLabel")}
        </label>
        <input
          id="github-token"
          type="password"
          autoComplete="off"
          value={token}
          onChange={(e) => setToken(e.target.value)}
          placeholder="github_pat_..."
          className={FIELD}
        />
        <p className="m-0 text-xs text-faint">
          {t("github.tokenHint")} <em>{t("github.readOnly")}</em>.{" "}
          <button type="button" onClick={() => openPage(TOKEN_URL)} className="canto-hit rounded-md px-1.5 hover:bg-hover hover:text-fg active:bg-active">
            {t("github.createToken")}
          </button>
        </p>
        <button type="submit" disabled={busy || !token.trim()} className="canto-hit min-h-8 self-start rounded-lg border border-edge bg-ink/40 px-3 font-semibold text-fg hover:border-line hover:bg-hover disabled:opacity-40">
          {busy ? t("github.checking") : t("github.saveToken")}
        </button>
      </form>
      {error && <ErrorBanner message={error} onRetry={() => retry.current?.()} busy={busy} />}
    </Panel>
  );
}
