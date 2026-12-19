import { SERIES } from "./compareMetrics";
import { t } from "../../i18n";

/** Pinned under the ranking while models are picked: their colors, the count, and the way into Comparar. */
export default function ModelsTray({ ids, onGo }: { ids: readonly string[]; onGo: () => void }) {
  return (
    <div className="sticky bottom-0 mt-2 flex items-center gap-2 rounded-xl border border-edge bg-panel px-2.5 py-2 text-[11px] text-muted">
      <span className="flex" aria-hidden="true">
        {ids.map((id, k) => (
          <i key={id} className="-ml-1 size-4 rounded-full border-2 border-panel first:ml-0" style={{ background: SERIES[k] }} />
        ))}
      </span>
      <span>{ids.length === 1 ? t("models.tray.one") : t("models.tray.many", { n: ids.length })}</span>
      <button
        type="button"
        disabled={ids.length < 2}
        onClick={onGo}
        className="canto-hit ml-auto min-h-7 rounded-md bg-accent px-3 font-semibold text-on-accent disabled:opacity-50"
      >
        {t("models.tray.go")} →
      </button>
    </div>
  );
}
