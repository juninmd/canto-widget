import { t } from "../../i18n";
import { bytes } from "../system/system";
import { PauseIcon, PlayIcon } from "../../components/Icons";
import Spinner from "../../components/Spinner";
import type { DockerContainer } from "./devTypes";
import { filterLogs, isUp, logLevel, logsCommand, type LogFilter } from "./docker";
import { Chip, CopyLine, IconButton } from "./DevBits";
import { CopyGlyph, LogsGlyph, RestartGlyph } from "./DevIcons";

type Props = {
  container: DockerContainer;
  logsOpen: boolean;
  lines: string[];
  logsLoading: boolean;
  level: LogFilter;
  onLevel: (level: LogFilter) => void;
  onAction: (kind: "start" | "stop" | "restart", name: string) => void;
  onLogs: (name: string) => void;
  onCopyShell: (name: string) => void;
  onOpenPort: (port: number) => void;
};

const LEVEL_TEXT = { error: "text-danger", warn: "text-warn", info: "text-muted", debug: "text-faint" } as const;
const STATE_TONE = {
  down: "bg-faint",
  bad: "bg-danger",
  starting: "bg-warn",
  up: "bg-ok",
} as const;

function stateLabel(c: DockerContainer): [string, keyof typeof STATE_TONE, string] {
  if (!isUp(c)) return [t("dev.docker.state.down"), "down", "text-muted"];
  if (c.health === "bad") return [t("dev.docker.state.bad"), "bad", "text-danger"];
  if (c.health === "starting") return [t("dev.docker.state.starting"), "starting", "text-warn"];
  return [t("dev.docker.state.up"), "up", "text-ok"];
}

/** One container: health, image, live metrics, port shortcuts and the actions that operate on it. */
export default function DevDockerContainer({
  container: c,
  logsOpen,
  lines,
  logsLoading,
  level,
  onLevel,
  onAction,
  onLogs,
  onCopyShell,
  onOpenPort,
}: Props) {
  const [stateText, stateTone, stateClass] = stateLabel(c);
  const up = isUp(c);
  const shown = filterLogs(lines, level);
  return (
    <li className="transition-colors hover:bg-hover/20">
      <div className="flex items-start gap-2 px-3 py-2.5">
        <div className="min-w-0 flex-1">
          <p className="flex min-w-0 flex-wrap items-center gap-x-1.5 gap-y-0.5 text-[12.5px] font-semibold leading-tight text-fg">
            <span className="truncate">{c.name}</span>
            <span className={`inline-flex items-center gap-1 text-[10px] font-semibold ${stateClass}`}>
              <span aria-hidden="true" className={`size-1.5 rounded-full ${STATE_TONE[stateTone]}`} />
              {stateText}
            </span>
          </p>
          <p className="mt-1 truncate font-mono text-[10.5px] text-faint">{c.image}</p>
          {up && <p className="mt-0.5 text-[11px] tabular-nums text-muted">{t("dev.docker.cpuMem", { cpu: c.cpu.toFixed(0), mem: bytes(c.mem) })}</p>}
          {c.ports.length > 0 && (
            <div className="mt-1 flex flex-wrap gap-1">
              {c.ports.map((p) => (
                <button
                  key={p}
                  type="button"
                  title={t("dev.docker.openPort", { port: p })}
                  aria-label={t("dev.docker.openPort", { port: p })}
                  onClick={() => onOpenPort(p)}
                  className="canto-hit rounded-md bg-accent/10 px-1.5 py-0.5 font-mono text-[10.5px] font-medium text-accent-text transition-colors hover:bg-accent/18"
                >
                  :{p}
                </button>
              ))}
            </div>
          )}
        </div>
        <div className="flex shrink-0 flex-wrap justify-end">
          {up ? (
            <>
              <IconButton label={t("dev.docker.stop", { name: c.name })} onClick={() => onAction("stop", c.name)}>
                <PauseIcon />
              </IconButton>
              <IconButton label={t("dev.docker.restart", { name: c.name })} onClick={() => onAction("restart", c.name)}>
                <RestartGlyph />
              </IconButton>
            </>
          ) : (
            <IconButton label={t("dev.docker.start", { name: c.name })} onClick={() => onAction("start", c.name)}>
              <PlayIcon />
            </IconButton>
          )}
          <IconButton label={t("dev.docker.logs", { name: c.name })} expanded={logsOpen} on={logsOpen} onClick={() => onLogs(c.name)}>
            <LogsGlyph />
          </IconButton>
          <IconButton label={t("dev.docker.shell", { name: c.name })} onClick={() => onCopyShell(c.name)}>
            <CopyGlyph />
          </IconButton>
        </div>
      </div>
      {logsOpen && (
        <div className="flex flex-col gap-2 border-t border-edge/60 bg-ink/30 px-3 py-2.5">
          <div role="group" aria-label={t("dev.docker.logLevel")} className="flex items-center gap-1">
            {(["all", "error", "warn"] as const).map((l) => (
              <Chip key={l} on={level === l} onClick={() => onLevel(l)}>
                {l === "all" ? t("dev.ports.all") : l.toUpperCase()}
              </Chip>
            ))}
            <span className="ml-auto font-mono text-[10px] tabular-nums text-faint">{shown.length}</span>
          </div>
          <div className="max-h-44 overflow-auto rounded-lg border border-edge/70 bg-ink/70 p-2 font-mono text-[10.5px] leading-relaxed">
            {logsLoading ? (
              <span role="status" className="flex items-center gap-1.5 text-faint">
                <Spinner />
                {t("dev.docker.logsLoading")}
              </span>
            ) : shown.length === 0 ? (
              <span className="text-faint">{t("dev.docker.logsEmpty")}</span>
            ) : (
              shown.map((l, i) => (
                <div key={`${i}-${l}`} className={`whitespace-pre-wrap break-all ${LEVEL_TEXT[logLevel(l)]}`}>
                  {l}
                </div>
              ))
            )}
          </div>
          <CopyLine text={logsCommand(c.name)} />
        </div>
      )}
    </li>
  );
}
