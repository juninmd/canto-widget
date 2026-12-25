import { t } from "../../i18n";
import { useDoNotDisturb } from "../alerts/doNotDisturb";

export default function StripFooter({ hint = "", onCustomize, onHide }: { hint?: string; onCustomize: () => void; onHide: () => void }) {
  const dnd = useDoNotDisturb();
  return (
    <div className="flex items-center gap-1 px-1 text-[10px] text-faint">
      <span className="min-w-0 flex-1 truncate">{hint}</span>
      <button
        type="button"
        data-nav
        aria-pressed={dnd.state.active}
        onClick={() => void (dnd.state.active ? dnd.stop() : dnd.start("1h"))}
        className="canto-hit rounded-md px-1.5 py-0.5 text-muted hover:text-fg aria-pressed:text-accent-text"
      >
        {dnd.state.active ? t("strip.resumeAlerts") : t("strip.pauseAlerts")}
      </button>
      <button type="button" data-nav onClick={onCustomize} className="canto-hit rounded-md px-1.5 py-0.5 text-muted hover:text-fg">
        {t("strip.customize")}
      </button>
      <button type="button" data-nav onClick={onHide} className="canto-hit rounded-md px-1.5 py-0.5 text-muted hover:text-fg">
        {t("strip.hide")}
      </button>
    </div>
  );
}
