import { useState } from "react";
import { api, errText, type SteamStatus } from "../../lib/api";
import { t } from "../../i18n";

const FIELD = "canto-field px-3 py-2 text-sm";
const KEY_PAGE = "https://steamcommunity.com/dev/apikey";

/** The SteamID64 is what every public list needs; the Web API key is optional and only adds "jogue agora". */
export default function SteamConnect({ onConnected }: { onConnected: (status: SteamStatus) => void }) {
  const [id, setId] = useState("");
  const [key, setKey] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      onConnected(await api.steamConnect(id, key));
    } catch (e) {
      setError(errText(e));
    } finally {
      setBusy(false);
    }
  }

  const step = (n: number) => (
    <span aria-hidden="true" className="grid size-5 shrink-0 place-items-center rounded-full bg-accent/15 text-[10px] font-bold text-accent-text ring-1 ring-accent/40">
      {n}
    </span>
  );
  return (
    <form onSubmit={save} className="wx-rise flex flex-col gap-3 overflow-hidden rounded-2xl border border-edge bg-panel text-xs text-muted">
      <header className="relative flex items-center gap-3 bg-gradient-to-br from-[#1b2838] via-[#2a475e]/70 to-transparent px-4 py-4">
        <span aria-hidden="true" className="grid size-11 shrink-0 place-items-center rounded-2xl bg-gradient-to-br from-[#66c0f4] to-[#1b2838] text-xl shadow-[0_8px_20px_-8px_#66c0f4]">
          🎮
        </span>
        <span className="flex min-w-0 flex-col gap-0.5">
          <h3 className="text-[15px] font-bold tracking-tight text-fg">{t("steam.connect.title")}</h3>
          <p className="text-[11px] leading-snug text-muted">{t("steam.connect.hint")}</p>
        </span>
      </header>
      <div className="flex flex-col gap-3 px-4 pb-4">
        <div className="flex flex-col gap-1.5">
          <span className="flex items-center gap-2">
            {step(1)}
            <label htmlFor="steam-id" className="font-medium text-fg">
              {t("steam.connect.idLabel")}
            </label>
          </span>
          <input
            id="steam-id"
            autoComplete="off"
            value={id}
            onChange={(e) => setId(e.target.value)}
            placeholder={t("steam.connect.idPlaceholder")}
            className={FIELD}
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <span className="flex items-center gap-2">
            {step(2)}
            <label htmlFor="steam-key" className="font-medium text-fg">
              {t("steam.connect.keyLabel")}
            </label>
          </span>
          <input
            id="steam-key"
            type="password"
            autoComplete="off"
            value={key}
            onChange={(e) => setKey(e.target.value)}
            placeholder={t("steam.connect.keyPlaceholder")}
            className={FIELD}
          />
          <button
            type="button"
            onClick={() => void api.openLink(KEY_PAGE).catch(() => {})}
            className="canto-hit self-start rounded-md px-1.5 text-[11px] text-accent-text hover:bg-hover active:bg-active"
          >
            {t("steam.connect.keyHelp")} ↗
          </button>
        </div>
        <button
          type="submit"
          disabled={busy || !id.trim()}
          className="canto-hit min-h-9 rounded-xl bg-accent px-3 text-[13px] font-semibold text-on-accent transition-opacity disabled:opacity-40"
        >
          {busy ? t("steam.connect.working") : t("steam.connect.submit")}
        </button>
        {error && (
          <p role="alert" className="text-danger">
            {error}
          </p>
        )}
      </div>
    </form>
  );
}
