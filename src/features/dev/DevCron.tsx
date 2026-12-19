import { useCallback, useEffect, useRef, useState } from "react";
import { api, errText } from "../../lib/api";
import { useToast } from "../../lib/toast";
import { useWindowVisible } from "../../lib/useWindowVisible";
import { LOCALE, t } from "../../i18n";
import ConfirmButton from "../../components/ConfirmButton";
import EmptyState from "../../components/EmptyState";
import ErrorBanner from "../../components/ErrorBanner";
import Skeleton from "../../components/Skeleton";
import { CrossIcon, PlayIcon, PlusIcon } from "../../components/Icons";
import type { CronListing, CronTask } from "./devTypes";
import { FilterTile, IconButton, Panel, Switch } from "./DevBits";
import { ScheduleGlyph } from "./DevIcons";
import { describeCron, nextLabel, nextRuns } from "./cron";

type CronFilter = "all" | "active" | "failed";
const POLL_MS = 20000;
const LIST = "flex flex-col divide-y divide-edge/60 overflow-hidden rounded-xl border border-edge/80 bg-ink/35";
const FIELD = "flex flex-col gap-1";
const LABEL = "text-[10px] font-semibold uppercase tracking-[0.07em] text-faint";
const INPUT = "canto-field h-8 w-full px-2.5 text-[12px]";

/** The scheduled tasks of this machine: the crontab on Linux and macOS, the Task Scheduler on Windows. */
export default function DevCron() {
  const [list, setList] = useState<CronListing | null>(null);
  const [error, setError] = useState("");
  const [filter, setFilter] = useState<CronFilter>("all");
  const [name, setName] = useState("");
  const [expr, setExpr] = useState("0 9 * * 1-5");
  const [command, setCommand] = useState("");
  const notify = useToast();
  const visible = useWindowVisible();
  const live = useRef(true);

  const load = useCallback(
    () =>
      api.devCronList().then(
        (l) => live.current && (setList(l), setError("")),
        (e) => live.current && setError(errText(e) || t("dev.error")),
      ),
    [],
  );

  useEffect(() => {
    live.current = true;
    if (!visible) return;
    void load();
    const id = setInterval(() => void load(), POLL_MS);
    return () => {
      live.current = false;
      clearInterval(id);
    };
  }, [visible, load]);

  async function change(action: string, task: CronTask | null, done?: string, extra: { name?: string; expr?: string; command?: string } = {}) {
    try {
      await api.devCronChange({ action, id: task?.id ?? "", raw: task?.raw ?? "", ...extra });
      if (done) notify({ message: done });
      await load();
      return true;
    } catch (e) {
      notify({ message: errText(e), type: "erro" });
      return false;
    }
  }

  const now = new Date();
  const items = list?.items ?? [];
  const activeCount = items.filter((i) => i.enabled).length;
  const failedCount = items.filter((i) => i.last === "failed").length;
  const shown = items.filter((i) => (filter === "all" ? true : filter === "active" ? i.enabled : i.last === "failed"));
  const runs = nextRuns(expr, now, 3);
  const words = describeCron(expr);

  function create() {
    if (!name.trim() || !command.trim()) return notify({ message: t("dev.cron.fill"), type: "erro" });
    void change("add", null, t("dev.cron.created"), { name: name.trim(), expr: expr.trim(), command: command.trim() }).then((ok) => {
      if (ok) {
        setName("");
        setCommand("");
      }
    });
  }

  return (
    <>
      {error && <ErrorBanner message={error} onRetry={() => void load()} />}
      {list && !list.available && (
        <p role="status" className="flex items-start gap-2 rounded-xl border border-warn/35 bg-warn/10 px-3 py-2 text-[11.5px] leading-snug text-warn">
          <span aria-hidden="true" className="mt-px grid size-4 shrink-0 place-items-center rounded-full border border-warn/60 text-[10px] font-bold">
            !
          </span>
          {t("dev.cron.unavailable")}
        </p>
      )}
      {list?.available && (
        <div role="group" aria-label={t("dev.cron.filters")} className="grid shrink-0 grid-cols-3 gap-1.5">
          <FilterTile
            active={filter === "all"}
            onClick={() => setFilter("all")}
            value={items.length}
            label={t("dev.cron.kpi.tasks")}
            ariaLabel={t("dev.cron.stat.tasks", { n: items.length })}
          />
          <FilterTile
            active={filter === "active"}
            onClick={() => setFilter("active")}
            value={activeCount}
            label={t("dev.cron.kpi.active")}
            ariaLabel={t("dev.cron.stat.active", { n: activeCount })}
            tone="ok"
          />
          <FilterTile
            active={filter === "failed"}
            onClick={() => setFilter("failed")}
            value={failedCount}
            label={t("dev.cron.kpi.failed")}
            ariaLabel={t("dev.cron.stat.failed", { n: failedCount })}
            tone={failedCount > 0 ? "danger" : "default"}
          />
        </div>
      )}
      {list === null ? (
        error ? null : <Skeleton label={t("dev.loading")} rows={3} />
      ) : list.available ? (
        shown.length === 0 ? (
          <ul>
            <EmptyState
              icon={<ScheduleGlyph />}
              title={t(items.length === 0 ? "dev.cron.empty" : "dev.cron.noMatch")}
              action={
                filter !== "all" ? (
                  <button
                    type="button"
                    onClick={() => setFilter("all")}
                    className="canto-hit min-h-[28px] rounded-md border border-edge bg-ink/40 px-2.5 text-[11.5px] font-medium text-muted transition-colors hover:bg-hover hover:text-fg"
                  >
                    {t("dev.clear")}
                  </button>
                ) : undefined
              }
            />
          </ul>
        ) : (
          <ul className={LIST}>
            {shown.map((task) => {
              const next = nextLabel(task, now);
              return (
                <li key={task.id} className={`transition-colors hover:bg-hover/20 ${task.enabled ? "" : "opacity-60"}`}>
                  <div className="flex items-start gap-2 px-3 py-2.5">
                    <div className="min-w-0 flex-1">
                      <p className="flex min-w-0 flex-wrap items-center gap-x-1.5 gap-y-0.5 text-[12.5px] font-semibold leading-tight text-fg">
                        <span className="truncate">{task.name}</span>
                        {!task.enabled ? (
                          <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-faint">
                            <span aria-hidden="true" className="size-1.5 rounded-full bg-faint" />
                            {t("dev.cron.disabled")}
                          </span>
                        ) : (
                          task.last && (
                            <span className={`inline-flex items-center gap-1 text-[10px] font-semibold ${task.last === "ok" ? "text-ok" : "text-danger"}`}>
                              <span aria-hidden="true" className={`size-1.5 rounded-full ${task.last === "ok" ? "bg-ok" : "bg-danger"}`} />
                              {t(task.last === "ok" ? "dev.cron.ok" : "dev.cron.failed")}
                            </span>
                          )
                        )}
                      </p>
                      <p className="mt-1 flex min-w-0 flex-wrap items-center gap-x-1.5 gap-y-0.5 text-[11px] text-muted">
                        <span className="max-w-full truncate rounded-md bg-hover/70 px-1.5 py-px font-mono text-[10.5px]">
                          {task.expr || t(`dev.cron.source.${list?.platform ?? "cron"}`)}
                        </span>
                        <span className="min-w-0 break-all font-mono text-[10.5px] text-faint">{task.command}</span>
                      </p>
                      <p className="mt-1 text-[11px] leading-snug text-faint">
                        {task.enabled ? (next ? t("dev.cron.next", { when: next }) : t("dev.cron.noNext")) : (describeCron(task.expr) ?? "")}
                      </p>
                    </div>
                    <div className="flex shrink-0 items-center gap-0.5">
                      <IconButton label={t("dev.cron.run", { name: task.name })} onClick={() => void change("run", task, t("dev.cron.ran", { name: task.name }))}>
                        <PlayIcon />
                      </IconButton>
                      {list?.can_create && (
                        <ConfirmButton
                          ask={t("dev.cron.removeAsk")}
                          yes={t("dev.cron.remove", { name: task.name })}
                          onConfirm={() => void change("remove", task)}
                          ariaLabel={t("dev.cron.remove", { name: task.name })}
                          className="canto-hit grid size-7 place-items-center rounded-md text-faint transition-colors hover:bg-danger/12 hover:text-danger"
                        >
                          <CrossIcon />
                        </ConfirmButton>
                      )}
                      <Switch on={task.enabled} label={t("dev.cron.toggle", { name: task.name })} onChange={() => void change("toggle", task)} />
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        )
      ) : null}
      {list && !list.can_create && list.available && (
        <p className="flex items-start gap-2 rounded-xl border border-edge/70 bg-ink/25 px-3 py-2 text-[11px] leading-snug text-muted">{t("dev.cron.winNote")}</p>
      )}
      {list?.can_create && (
        <Panel className="gap-3">
          <div className="flex items-center gap-1.5">
            <span aria-hidden="true" className="grid size-6 place-items-center rounded-md bg-accent/12 text-accent-text">
              <PlusIcon />
            </span>
            <h3 className="text-[11px] font-semibold uppercase tracking-[0.08em] text-accent-text">{t("dev.cron.new")}</h3>
          </div>
          <div className={FIELD}>
            <label htmlFor="dev-cron-name" className={LABEL}>
              {t("dev.cron.name")}
            </label>
            <input id="dev-cron-name" value={name} onChange={(e) => setName(e.target.value)} placeholder={t("dev.cron.name")} aria-label={t("dev.cron.name")} className={INPUT} />
          </div>
          <div className={FIELD}>
            <label htmlFor="dev-cron-expr" className={LABEL}>
              {t("dev.cron.expr")}
            </label>
            <input
              id="dev-cron-expr"
              value={expr}
              onChange={(e) => setExpr(e.target.value)}
              aria-label={t("dev.cron.expr")}
              spellCheck={false}
              className={`${INPUT} font-mono text-[11.5px]`}
            />
            <p className={`text-[11px] font-medium ${words ? "text-accent-text" : "text-danger"}`}>{words ?? t("dev.cron.invalid")}</p>
            {runs.length > 0 && (
              <p className="text-[10.5px] leading-snug text-faint tabular-nums">
                {t("dev.cron.nextRuns", {
                  list: runs.map((r) => r.toLocaleString(LOCALE, { weekday: "short", day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" })).join(" · "),
                })}
              </p>
            )}
          </div>
          <div className={FIELD}>
            <label htmlFor="dev-cron-command" className={LABEL}>
              {t("dev.cron.command")}
            </label>
            <input
              id="dev-cron-command"
              value={command}
              onChange={(e) => setCommand(e.target.value)}
              placeholder={t("dev.cron.command")}
              aria-label={t("dev.cron.command")}
              spellCheck={false}
              className={`${INPUT} font-mono text-[11.5px]`}
            />
          </div>
          <button
            type="button"
            disabled={!words}
            onClick={create}
            className="canto-hit min-h-[30px] self-start rounded-md border border-accent/45 bg-accent/15 px-3 text-[11.5px] font-semibold text-accent-text transition-colors hover:bg-accent/22 disabled:cursor-default disabled:opacity-40"
          >
            {t("dev.cron.create")}
          </button>
        </Panel>
      )}
    </>
  );
}
