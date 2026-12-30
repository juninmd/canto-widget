import type { AgendaItem } from "../../lib/api";
import { t } from "../../i18n";
import { hour } from "../agenda/agenda";
import { duration } from "../agenda/agendaFree";
import { nowNext } from "./briefModel";

function until(minutes: number): string {
  const h = Math.floor(minutes / 60);
  return h ? t("agenda.inHours", { h, mm: String(minutes % 60).padStart(2, "0") }) : t("agenda.inMinutes", { n: minutes });
}

type RowProps = { item: AgendaItem; label: string; when: string; live: boolean; privacy: boolean; onJoin: (url: string) => void };

function Row({ item, label, when, live, privacy, onJoin }: RowProps) {
  const mask = privacy ? "blur-sm select-none" : "";
  return (
    <div
      data-surface={live ? "now" : undefined}
      className={`flex items-center gap-3 rounded-xl border border-edge border-l-2 bg-ink/40 px-3 py-2 ${live ? "border-l-accent" : "border-l-edge"}`}
    >
      <div className="min-w-0 flex-1">
        <p className={`flex justify-between gap-2 text-[10.5px] font-semibold uppercase tracking-wider ${live ? "text-accent-text" : "text-faint"}`}>
          <span>{label}</span>
          <span>{when}</span>
        </p>
        <p className={`truncate text-[13.5px] font-semibold text-fg ${mask}`}>{item.title}</p>
        <p className="truncate font-mono text-[11px] tabular-nums text-muted">
          {hour(item)}
          {item.location && <> · <span className={mask}>{item.location}</span></>}
        </p>
      </div>
      {item.meet && (
        <button
          type="button"
          onClick={() => onJoin(item.meet!)}
          title={t("brief.join")}
          aria-label={privacy ? t("brief.join") : `${t("brief.join")}: ${item.title}`}
          className={`shrink-0 rounded-md px-2.5 py-1 text-[11.5px] font-semibold ${live ? "bg-accent text-on-accent" : "border border-edge text-fg hover:bg-hover"}`}
        >
          {t("brief.joinShort")}
        </button>
      )}
    </div>
  );
}

/** The Home's agenda block: the meeting under way and the next one. The hour-by-hour day stays in the Agenda tab. */
export default function BriefNowNext({ agenda, now, privacy = false, onJoin }: { agenda: AgendaItem[]; now: Date; privacy?: boolean; onJoin: (url: string) => void }) {
  const { current, next, later } = nowNext(agenda, now);
  return (
    <div className="flex flex-col gap-2">
      {current && (
        <Row item={current.item} label={t("agenda.hero.now")} when={t("agenda.hero.endsIn", { duration: duration(current.left) })} live privacy={privacy} onJoin={onJoin} />
      )}
      {next && <Row item={next.item} label={t("agenda.hero.next")} when={until(next.in)} live={false} privacy={privacy} onJoin={onJoin} />}
      {!current && !next && <p className="text-[12.5px] text-muted">{t("brief.nowNext.none")}</p>}
      {later > 0 && <p className="text-[11.5px] text-faint">{t("brief.nowNext.later", { n: later })}</p>}
    </div>
  );
}
