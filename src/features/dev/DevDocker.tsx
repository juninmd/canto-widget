import { useMemo, useState } from "react";
import { api, errText } from "../../lib/api";
import { useToast } from "../../lib/toast";
import { useLatestRequest } from "../../lib/useLatestRequest";
import { t } from "../../i18n";
import EmptyState from "../../components/EmptyState";
import SearchField from "../../components/SearchField";
import type { DockerContainer, DockerState } from "./devTypes";
import { filterContainers, groupContainers, isUp, shellCommand, type LogFilter } from "./docker";
import { Chip, copyText, GroupLabel, IconButton } from "./DevBits";
import { DockerGlyph, RefreshGlyph } from "./DevIcons";
import DevDockerContainer from "./DevDockerContainer";
import { DockerImagesPane, DockerNetworksPane, DockerVolumesPane } from "./DevDockerPanes";

type Pane = "containers" | "images" | "volumes" | "networks";
const SUBS: Pane[] = ["containers", "images", "volumes", "networks"];
const LIST = "flex flex-col divide-y divide-edge/60 overflow-hidden rounded-xl border border-edge bg-ink/40";

/** Containers by compose project, images, volumes and networks. Only mounted while the engine answers (DevTab hides it otherwise). */
export default function DevDocker({ state, reload }: { state: DockerState; reload: () => Promise<void> }) {
  const [sub, setSub] = useState<Pane>("containers");
  const [query, setQuery] = useState("");
  const [onlyRunning, setOnlyRunning] = useState(false);
  const [logFor, setLogFor] = useState("");
  const [lines, setLines] = useState<string[]>([]);
  const [logsLoading, setLogsLoading] = useState(false);
  const [level, setLevel] = useState<LogFilter>("all");
  const [refreshing, setRefreshing] = useState(false);
  const notify = useToast();
  // Logs requests can overlap across containers; only the latest selection may write its lines.
  const { bump, isLatest } = useLatestRequest();

  function moveSub(e: React.KeyboardEvent, i: number) {
    let to: number | undefined;
    if (e.key === "ArrowRight") to = (i + 1) % SUBS.length;
    else if (e.key === "ArrowLeft") to = (i - 1 + SUBS.length) % SUBS.length;
    else if (e.key === "Home") to = 0;
    else if (e.key === "End") to = SUBS.length - 1;
    if (to === undefined) return;
    e.preventDefault();
    setSub(SUBS[to]);
    document.getElementById(`dev-docker-tab-${SUBS[to]}`)?.focus();
  }

  async function act(kind: string, target: string, done?: string) {
    try {
      await api.devDockerAction(kind, target);
      if (done) notify({ message: done });
      await reload();
    } catch (e) {
      notify({ message: errText(e), type: "erro" });
    }
  }

  async function refresh() {
    setRefreshing(true);
    try {
      await reload();
    } finally {
      setRefreshing(false);
    }
  }

  async function showLogs(name: string) {
    const id = bump();
    if (logFor === name) {
      setLogFor("");
      setLines([]);
      setLogsLoading(false);
      return;
    }
    setLogFor(name);
    setLines([]);
    setLogsLoading(true);
    try {
      const next = await api.devDockerLogs(name);
      if (isLatest(id)) {
        setLines(next);
        setLogsLoading(false);
      }
    } catch (e) {
      if (isLatest(id)) {
        setLogsLoading(false);
        notify({ message: errText(e), type: "erro" });
      }
    }
  }

  async function prune(kind: "images" | "volumes") {
    try {
      notify({ message: t("dev.docker.pruned", { msg: await api.devDockerPrune(kind) }) });
      await reload();
    } catch (e) {
      notify({ message: errText(e), type: "erro" });
    }
  }

  function toggleGroup(list: DockerContainer[]) {
    const allUp = list.every(isUp);
    const targets = list.filter((c) => (allUp ? isUp(c) : !isUp(c)));
    void Promise.all(targets.map((c) => api.devDockerAction(allUp ? "stop" : "start", c.name))).then(
      () => reload(),
      (e) => notify({ message: errText(e), type: "erro" }),
    );
  }

  const groups = useMemo(() => groupContainers(filterContainers(state.containers, query, onlyRunning)), [state.containers, query, onlyRunning]);
  const up = state.containers.filter(isUp).length;
  const counts: Record<Pane, number> = {
    containers: state.containers.length,
    images: state.images.length,
    volumes: state.volumes.length,
    networks: state.networks.length,
  };
  const filtering = query.trim() !== "" || onlyRunning;
  const clearFilters = () => {
    setQuery("");
    setOnlyRunning(false);
  };

  return (
    <>
      <div className="flex shrink-0 items-center gap-2.5 rounded-xl border border-edge bg-ink/40 px-3 py-2">
        <span aria-hidden="true" className="grid size-8 shrink-0 place-items-center rounded-lg bg-ok/10 text-ok">
          <DockerGlyph size={16} />
        </span>
        <div className="min-w-0 flex-1">
          <p className="flex items-center gap-1.5 truncate text-[12px] font-semibold text-fg">
            <span aria-hidden="true" className="size-1.5 shrink-0 rounded-full bg-ok" />
            {t("dev.docker.running")}
          </p>
          <p className="mt-0.5 truncate text-[11px] text-muted">
            {t("dev.docker.version", { v: state.version, up, total: state.containers.length })}
          </p>
        </div>
        <IconButton label={t("dev.refresh")} disabled={refreshing} onClick={() => void refresh()}>
          <RefreshGlyph />
        </IconButton>
      </div>
      <div role="tablist" aria-label={t("dev.sub.docker")} className="flex shrink-0 flex-wrap gap-x-4 border-b border-edge">
        {SUBS.map((s, i) => (
          <button
            key={s}
            id={`dev-docker-tab-${s}`}
            type="button"
            role="tab"
            aria-selected={sub === s}
            aria-controls="dev-docker-panel"
            aria-label={t(`dev.docker.sub.${s}`)}
            tabIndex={sub === s ? 0 : -1}
            onClick={() => setSub(s)}
            onKeyDown={(e) => moveSub(e, i)}
            className={`canto-hit relative -mb-px inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap border-b-2 px-0.5 pb-1.5 pt-0.5 text-[12px] transition-colors focus-visible:rounded-sm focus-visible:outline-offset-[-2px] ${
              sub === s ? "border-accent font-semibold text-fg" : "border-transparent text-muted hover:border-line/50 hover:text-fg"
            }`}
          >
            {t(`dev.docker.sub.${s}`)}
            <span aria-hidden="true" className={`rounded px-1 font-mono text-[9.5px] leading-4 tabular-nums ${sub === s ? "bg-accent/12 text-accent-text" : "bg-hover text-muted"}`}>
              {counts[s]}
            </span>
          </button>
        ))}
      </div>
      <div id="dev-docker-panel" role="tabpanel" aria-labelledby={`dev-docker-tab-${sub}`} className="flex shrink-0 flex-col gap-2.5">
      {sub === "containers" && (
        <>
          <div className="flex shrink-0 items-center gap-2">
            <div className="min-w-0 flex-1">
              <SearchField value={query} onChange={setQuery} label={t("dev.docker.search")} placeholder={t("dev.docker.search")} />
            </div>
            <Chip on={onlyRunning} onClick={() => setOnlyRunning(!onlyRunning)}>
              {t("dev.docker.onlyRunning")}
            </Chip>
          </div>
          {groups.length === 0 ? (
            <ul>
              <EmptyState
                icon={<DockerGlyph />}
                title={t(filtering ? "dev.docker.emptyFiltered" : "dev.docker.empty")}
                action={
                  filtering ? (
                    <button
                      type="button"
                      onClick={clearFilters}
                      className="canto-hit min-h-[28px] rounded-md border border-edge bg-ink/40 px-2.5 text-[11.5px] font-medium text-muted transition-colors hover:bg-hover hover:text-fg"
                    >
                      {t("dev.clear")}
                    </button>
                  ) : undefined
                }
              />
            </ul>
          ) : (
            groups.map(([project, list]) => {
              const allUp = list.every(isUp);
              return (
                <section key={project || "-"} className="flex flex-col gap-1.5">
                  <GroupLabel
                    right={
                      project ? (
                        <button
                          type="button"
                          onClick={() => toggleGroup(list)}
                          className="canto-hit min-h-[24px] rounded-md px-1.5 text-[11px] font-medium text-muted transition-colors hover:bg-hover hover:text-fg"
                        >
                          {allUp ? t("dev.docker.stopGroup") : t("dev.docker.startGroup")}
                        </button>
                      ) : undefined
                    }
                  >
                    {project ? t("dev.docker.compose", { name: project }) : t("dev.docker.standalone")}
                  </GroupLabel>
                  <ul className={LIST}>
                    {list.map((c) => (
                      <DevDockerContainer
                        key={c.id}
                        container={c}
                        logsOpen={logFor === c.name}
                        lines={logFor === c.name ? lines : []}
                        logsLoading={logFor === c.name && logsLoading}
                        level={level}
                        onLevel={setLevel}
                        onAction={(kind, name) => void act(kind, name)}
                        onLogs={(name) => void showLogs(name)}
                        onCopyShell={(name) => copyText(shellCommand(name))}
                        onOpenPort={(port) => void api.openLink(`http://localhost:${port}`).catch(() => {})}
                      />
                    ))}
                  </ul>
                </section>
              );
            })
          )}
        </>
      )}
      {sub === "images" && <DockerImagesPane state={state} onPrune={() => void prune("images")} onAction={(kind, target) => void act(kind, target)} />}
      {sub === "volumes" && <DockerVolumesPane state={state} onPrune={() => void prune("volumes")} onAction={(kind, target) => void act(kind, target)} />}
      {sub === "networks" && <DockerNetworksPane state={state} />}
      </div>
    </>
  );
}
