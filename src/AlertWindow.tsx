import Alert from "./features/alerts/Alert";
import { alertOpeners } from "./features/alerts/alertOpeners";
import { useAlertDisplay } from "./features/alerts/alertPrefs";
import CompactAlerts from "./features/alerts/CompactAlerts";
import { useAlertFeed } from "./features/alerts/useAlertFeed";
import { takesAlerts, useStripConfig } from "./features/strip/useStripConfig";

/** The pop-up's own window: it rings over a minimized or locked widget and never touches the vault window. */
export default function AlertWindow() {
  const pill = useStripConfig();
  // While the pill lists them, a hidden pop-up reading them too would ring twice.
  const active = pill !== undefined && !takesAlerts(pill);
  const { alerts, drop } = useAlertFeed({ active, settles: active });
  const { style } = useAlertDisplay();
  const shared = { events: alerts, onDismiss: drop, ...alertOpeners };
  return (
    <div className="relative h-screen">
      {/* "pill" gets here only with the pill off, when the line stands in for it. */}
      {style === "card" ? <Alert {...shared} /> : <CompactAlerts {...shared} edge={style === "edge"} />}
    </div>
  );
}
