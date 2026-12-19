import { t } from "../../i18n";
import { bytes } from "../system/system";
import ConfirmButton from "../../components/ConfirmButton";
import { CrossIcon, MoreIcon } from "../../components/Icons";
import { IS_WINDOWS } from "../../lib/platform";
import type { PortEntry } from "./devTypes";
import { CopyLine, IconButton } from "./DevBits";
import { projectOf, portCommands, siblings } from "./ports";

type Props = {
  entry: PortEntry;
  all: PortEntry[];
  expanded: boolean;
  watched: boolean;
  onToggle: () => void;
  onWatch: () => void;
  onKill: () => void;
  onKillTree: () => void;
};

/** One listening port: the row reads at a glance, and opening it shows the command, parent and copyable OS commands. */
export default function DevPortRow({ entry: e, all, expanded, watched, onToggle, onWatch, onKill, onKillTree }: Props) {
  const project = projectOf(e);
  const also = siblings(all, e);
  return (
    <li className="transition-colors hover:bg-hover/25">
      <div className="flex items-start gap-2.5 px-3 py-2.5">
        <div className="w-11 shrink-0 pt-px">
          <p className="font-mono text-[14px] font-semibold leading-tight text-accent-text tabular-nums">{e.port}</p>
          <p className="mt-0.5 text-[9.5px] font-semibold uppercase tracking-[0.06em] text-faint">{e.proto}</p>
        </div>
        <div className="min-w-0 flex-1">
          <p className="flex min-w-0 flex-wrap items-center gap-x-1.5 gap-y-0.5 text-[12.5px] font-semibold leading-tight text-fg">
            <span className="truncate">{e.name}</span>
            {e.exposed && (
              <span title={t("dev.ports.exposedTip")} className="rounded-md bg-warn/12 px-1.5 py-0.5 text-[9.5px] font-semibold uppercase tracking-wide text-warn">
                {t("dev.ports.exposed")}
              </span>
            )}
            {watched && (
              <span className="rounded-md bg-accent/10 px-1.5 py-0.5 text-[9.5px] font-semibold text-accent-text">
                {t("dev.ports.watching")}
              </span>
            )}
          </p>
          <p className="mt-1 flex min-w-0 flex-wrap items-center gap-x-1.5 text-[11px] leading-snug text-muted">
            <span className="rounded-md bg-hover/70 px-1.5 py-px font-medium text-fg/85">{project}</span>
            <span className="text-faint">· PID {e.pid}</span>
            {e.mem > 0 && <span className="text-faint">· {bytes(e.mem)}</span>}
          </p>
        </div>
        <div className="flex shrink-0 items-center gap-0.5">
          <IconButton label={t("dev.ports.details", { name: e.name })} expanded={expanded} on={expanded} onClick={onToggle}>
            <MoreIcon />
          </IconButton>
          <ConfirmButton
            ask={t("dev.ports.confirmAsk", { name: e.name })}
            yes={t("dev.ports.confirmYes")}
            onConfirm={onKill}
            ariaLabel={t("dev.ports.kill", { name: e.name })}
            className="canto-hit grid size-7 place-items-center rounded-md text-faint transition-colors hover:bg-danger/12 hover:text-danger"
          >
            <CrossIcon />
          </ConfirmButton>
        </div>
      </div>
      {expanded && (
        <div className="flex flex-col gap-2.5 border-t border-edge/60 bg-ink/30 px-3 py-2.5">
          <dl className="grid grid-cols-[78px_1fr] gap-x-2.5 gap-y-1 text-[11px]">
            <dt className="text-faint">{t("dev.ports.command")}</dt>
            <dd className="min-w-0 break-all font-mono text-[10.5px] leading-snug text-muted">{e.cmd || e.name}</dd>
            <dt className="text-faint">{t("dev.ports.parent")}</dt>
            <dd className="min-w-0 break-words text-muted">
              PID {e.ppid}
              {also.length > 0 && ` · ${t("dev.ports.alsoHolds", { ports: also.join(", ") })}`}
            </dd>
          </dl>
          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={onKillTree}
              className="canto-hit min-h-[26px] rounded-md border border-danger/25 bg-danger/10 px-2 text-[11px] font-medium text-danger transition-colors hover:bg-danger/18"
            >
              {t("dev.ports.killTree")}
            </button>
            <button
              type="button"
              onClick={onWatch}
              className={`canto-hit min-h-[26px] rounded-md border px-2 text-[11px] font-medium transition-colors ${
                watched ? "border-accent/40 bg-accent/10 text-accent-text" : "border-edge/80 bg-ink/30 text-muted hover:bg-hover/50 hover:text-fg"
              }`}
            >
              {watched ? t("dev.ports.unwatch") : t("dev.ports.watch")}
            </button>
          </div>
          <div className="flex flex-col gap-1">
            {portCommands(e, IS_WINDOWS).map((c) => (
              <CopyLine key={c} text={c} />
            ))}
          </div>
        </div>
      )}
    </li>
  );
}
