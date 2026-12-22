import { t } from "../../i18n";
import type { HealthEndpoint } from "./healthTypes";

/** What an endpoint may ring about; the certificate only exists when the DNS check reads one. */
export default function HealthAlertFields({ endpoint: e, onChange }: { endpoint: HealthEndpoint; onChange: (patch: Partial<HealthEndpoint>) => void }) {
  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs">
      <label className="flex items-center gap-1.5">
        <input type="checkbox" className="canto-box" checked={e.alert_down} onChange={(ev) => onChange({ alert_down: ev.target.checked })} />
        {t("health.alert.down")}
      </label>
      <label className="flex items-center gap-1.5">
        <input type="checkbox" className="canto-box" checked={e.alert_slow} onChange={(ev) => onChange({ alert_slow: ev.target.checked })} />
        {t("health.alert.slow")}
      </label>
      {e.kind === "dns" && (
        <label className="flex items-center gap-1.5">
          <input type="checkbox" className="canto-box" checked={e.alert_cert} onChange={(ev) => onChange({ alert_cert: ev.target.checked })} />
          {t("health.alert.cert", { days: 14 })}
        </label>
      )}
    </div>
  );
}
