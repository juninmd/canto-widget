import { t } from "../../i18n";

/** Tells a missing Google account apart from an empty day and offers the way to Settings. */
export default function AgendaConnectNotice({ onOpenSettings }: { onOpenSettings?: () => void }) {
  return (
    <p className="flex flex-wrap items-center gap-x-2 text-[11px] text-muted">
      {t("agenda.notConnected")}
      {onOpenSettings && (
        <button type="button" onClick={onOpenSettings} className="canto-hit font-semibold text-accent-text hover:underline">
          {t("agenda.openSettings")}
        </button>
      )}
    </p>
  );
}
