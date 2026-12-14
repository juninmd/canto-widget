import { useState } from "react";
import { api, errText, type TrafficStatus } from "../../lib/api";
import { t } from "../../i18n";

const BUFFERS = [0, 5, 10, 15, 20] as const;

/** "Avisar a hora de sair": for a meeting with an address, a notice at the time to leave, from the live travel time. */
export default function MapLeaveSetting({ status, onChanged }: { status: TrafficStatus; onChanged: (s: TrafficStatus) => void }) {
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const { on, buffer_min: buffer } = status.leave;

  async function change(nextOn: boolean, nextBuffer: number) {
    if (busy) return;
    setBusy(true);
    try {
      onChanged(await api.trafficSetLeave(nextOn, nextBuffer));
      setError("");
    } catch (e) {
      setError(errText(e));
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="rounded-xl border border-edge bg-ink/40 p-2.5 text-xs">
      <label className="flex min-h-[24px] items-center gap-2 text-fg">
        <input type="checkbox" checked={on} disabled={busy || !status.origin} onChange={(e) => void change(e.target.checked, buffer)} className="canto-box" />
        {t("map.leaveAlert.title")}
      </label>
      {on && (
        <div className="mt-1.5 flex items-center gap-2 text-muted">
          <span aria-hidden="true">{t("map.leaveAlert.buffer")}</span>
          <select
            aria-label={t("map.leaveAlert.buffer")}
            value={buffer}
            disabled={busy}
            onChange={(e) => void change(true, Number(e.target.value))}
            className="canto-hit min-h-7 rounded-lg border border-edge bg-ink px-2 text-xs text-fg"
          >
            {BUFFERS.map((m) => (
              <option key={m} value={m}>{t("focus.minutes", { min: m })}</option>
            ))}
          </select>
        </div>
      )}
      <p className="mt-1 text-[11px] text-faint">{t("map.leaveAlert.hint")}</p>
      {error && <p role="alert" className="mt-1 text-danger">{error}</p>}
    </section>
  );
}
