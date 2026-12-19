import { useRef, useState } from "react";
import { api, errText } from "../../lib/api";
import { t } from "../../i18n";
import ErrorBanner from "../../components/ErrorBanner";
import { Panel } from "./ForgeBits";

const FIELD = "canto-field w-full px-3 py-2 text-sm";

/** GitLab.com or a self-hosted instance: address plus a personal token with `read_api`. */
export default function GitlabConnect({ onConnected }: { onConnected: () => void }) {
  const [baseUrl, setBaseUrl] = useState("https://gitlab.com");
  const [token, setToken] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const retry = useRef<(() => void) | null>(null);
  const tokenPage = `${baseUrl.trim().replace(/\/+$/, "") || "https://gitlab.com"}/-/user_settings/personal_access_tokens?name=Canto&scopes=read_api`;

  async function save() {
    setError("");
    setBusy(true);
    try {
      await api.gitlabConnect(baseUrl, token);
      setToken("");
      onConnected();
    } catch (e) {
      retry.current = () => void save();
      setError(errText(e));
    } finally {
      setBusy(false);
    }
  }

  return (
    <Panel className="gap-2 text-xs text-muted">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          void save();
        }}
        className="flex flex-col gap-2"
      >
        <h2 className="m-0 text-sm font-semibold text-fg">GitLab</h2>
        <p className="m-0">{t("gitlab.intro")}</p>
        <label htmlFor="gitlab-url" className="text-fg">
          {t("gitlab.urlLabel")}
        </label>
        <input
          id="gitlab-url"
          type="url"
          inputMode="url"
          autoComplete="off"
          value={baseUrl}
          onChange={(e) => setBaseUrl(e.target.value)}
          placeholder={t("gitlab.urlPlaceholder")}
          className={FIELD}
        />
        <label htmlFor="gitlab-token" className="text-fg">
          {t("gitlab.tokenLabel")}
        </label>
        <input
          id="gitlab-token"
          type="password"
          autoComplete="off"
          value={token}
          onChange={(e) => setToken(e.target.value)}
          placeholder="glpat-..."
          className={FIELD}
        />
        <p className="m-0 text-xs text-faint">
          {t("gitlab.scopeHint")} <em>read_api</em>.{" "}
          {/^https:\/\//.test(baseUrl.trim()) && (
            <button
              type="button"
              onClick={() =>
                void api.openLink(tokenPage).catch((e) => {
                  retry.current = () => void api.openLink(tokenPage).catch(() => {});
                  setError(errText(e));
                })
              }
              className="canto-hit rounded-md px-1.5 hover:bg-hover hover:text-fg active:bg-active"
            >
              {t("gitlab.createToken")}
            </button>
          )}
        </p>
        <button type="submit" disabled={busy || !token.trim() || !baseUrl.trim()} className="canto-hit min-h-8 self-start rounded-lg border border-edge bg-ink/40 px-3 font-semibold text-fg hover:border-line hover:bg-hover disabled:opacity-40">
          {busy ? t("gitlab.checking") : t("gitlab.connect")}
        </button>
      </form>
      {error && <ErrorBanner message={error} onRetry={() => retry.current?.()} busy={busy} />}
    </Panel>
  );
}
