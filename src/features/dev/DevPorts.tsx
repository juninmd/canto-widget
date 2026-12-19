import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { api, errText } from "../../lib/api";
import { useToast } from "../../lib/toast";
import { useWindowVisible } from "../../lib/useWindowVisible";
import { useLatestRequest } from "../../lib/useLatestRequest";
import { t } from "../../i18n";
import ErrorBanner from "../../components/ErrorBanner";
import EmptyState from "../../components/EmptyState";
import SearchField from "../../components/SearchField";
import Skeleton from "../../components/Skeleton";
import { CrossIcon, MoreIcon, PulseIcon } from "../../components/Icons";
import type { PortEntry } from "./devTypes";
import { Chip, FilterTile, GroupLabel, IconButton, Panel } from "./DevBits";
import { RefreshGlyph, StarGlyph } from "./DevIcons";
import DevPortRow from "./DevPortRow";
import { filterPorts, freedWatches, groupByProject, portQuery, sortPorts, type PortSort, type PortWatch, type Proto } from "./ports";

const POLL_MS = 3000;
const FAV_KEY = "canto.devFavPorts";
const SORTS: PortSort[] = ["port", "name", "pid", "mem"];

function savedFavs(): number[] {
  try {
    const list: unknown = JSON.parse(localStorage.getItem(FAV_KEY) ?? "[]");
    return Array.isArray(list) ? list.filter((n): n is number => Number.isInteger(n)) : [];
  } catch {
    return [];
  }
}

const key = (e: PortEntry) => `${e.proto}:${e.port}:${e.pid}`;
const sameWatch = (a: PortWatch, b: PortWatch) => a.port === b.port && a.proto === b.proto;
const LIST = "flex flex-col divide-y divide-edge/60 overflow-hidden rounded-xl border border-edge/80 bg-ink/35";

/** Who holds which port: the live list, a search that doubles as "is 3000 free?", favorites and a kill that asks first. */
export default function DevPorts() {
  const [list, setList] = useState<PortEntry[] | null>(null);
  const [error, setError] = useState("");
  const [query, setQuery] = useState("");
  const [proto, setProto] = useState<Proto>("all");
  const [onlyDev, setOnlyDev] = useState(true);
  const [exposed, setExposed] = useState(false);
  const [group, setGroup] = useState(false);
  const [sort, setSort] = useState<PortSort>("port");
  const [more, setMore] = useState(false);
  const [open, setOpen] = useState("");
  const [favs, setFavs] = useState<number[]>(savedFavs);
  const [watched, setWatched] = useState<PortWatch[]>([]);
  const notify = useToast();
  const visible = useWindowVisible();
  const live = useRef(true);
  const watching = useRef<PortWatch[]>([]);
  watching.current = watched;
  const { bump, isLatest } = useLatestRequest();

  const load = useCallback(() => {
    const id = bump();
    return api.devPortsList().then(
      (l) => {
        if (!live.current || !isLatest(id)) return;
        setList(l);
        setError("");
        const done = freedWatches(watching.current, l);
        if (done.length) {
          done.forEach((w) => notify({ message: t("dev.ports.freedToast", { port: w.port }) }));
          setWatched((w) => w.filter((x) => !done.some((d) => sameWatch(x, d))));
        }
      },
      (e) => live.current && isLatest(id) && setError(errText(e) || t("dev.error")),
    );
  }, [notify, bump, isLatest]);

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

  const saveFavs = (next: number[]) => {
    setFavs(next);
    try {
      localStorage.setItem(FAV_KEY, JSON.stringify(next));
    } catch {
      // Private mode: the favorites last until the window closes.
    }
  };

  async function kill(e: PortEntry, tree: boolean) {
    try {
      const n = await api.devPortKill(e.pid, tree);
      notify({ message: tree && n > 1 ? t("dev.ports.treeKilled", { n }) : t("dev.ports.killed", { name: e.name, pid: e.pid }) });
      void load();
    } catch (err) {
      notify({ message: errText(err), type: "erro" });
    }
  }

  function toggleWatch(e: PortEntry) {
    const on = watched.some((w) => w.port === e.port && w.proto === e.proto);
    setWatched(on ? watched.filter((w) => !(w.port === e.port && w.proto === e.proto)) : [...watched, { port: e.port, proto: e.proto }]);
  }

  const all = list ?? [];
  const clearFilters = () => (setQuery(""), setProto("all"), setExposed(false), setOnlyDev(false));
  const shown = useMemo(() => sortPorts(filterPorts(all, { query, proto, onlyDev, exposed }), sort), [all, query, proto, onlyDev, exposed, sort]);
  const asked = portQuery(query);
  const holder = asked === null || list === null ? undefined : all.find((e) => e.port === asked);
  const busy = (p: number) => all.some((e) => e.port === p);
  const filtering = query.trim() !== "" || proto !== "all" || exposed || onlyDev;

  const toggleFav = (port: number) => saveFavs(favs.includes(port) ? favs.filter((f) => f !== port) : [...favs, port].slice(-8));

  const empty = (
    <ul>
      <EmptyState
        icon={<PulseIcon />}
        title={t(all.length === 0 ? "dev.ports.empty" : "dev.ports.emptyFiltered")}
        action={
          all.length > 0 && filtering ? (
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
  );

  const row = (e: PortEntry) => (
    <DevPortRow
      key={key(e)}
      entry={e}
      all={all}
      expanded={open === key(e)}
      watched={watched.some((w) => w.port === e.port && w.proto === e.proto)}
      onToggle={() => setOpen(open === key(e) ? "" : key(e))}
      onWatch={() => toggleWatch(e)}
      onKill={() => void kill(e, false)}
      onKillTree={() => void kill(e, true)}
    />
  );

  return (
    <>
      {error && <ErrorBanner message={error} onRetry={() => void load()} />}
      <div role="group" aria-label={t("dev.ports.stats")} className="grid shrink-0 grid-cols-3 gap-1.5">
        <FilterTile
          active={proto === "all" && !exposed}
          onClick={() => (setProto("all"), setExposed(false), setOnlyDev(false))}
          value={all.length}
          label={t("dev.ports.kpi.inUse")}
          ariaLabel={t("dev.ports.stat.inUse", { n: all.length })}
        />
        <FilterTile
          active={proto === "TCP" && !exposed}
          onClick={() => (setProto("TCP"), setExposed(false), setOnlyDev(false))}
          value={all.filter((e) => e.proto === "TCP").length}
          label={t("dev.ports.kpi.tcp")}
          ariaLabel={t("dev.ports.stat.tcp", { n: all.filter((e) => e.proto === "TCP").length })}
        />
        <FilterTile
          active={exposed}
          onClick={() => (setProto("all"), setExposed(!exposed), setOnlyDev(false))}
          value={all.filter((e) => e.exposed).length}
          label={t("dev.ports.kpi.exposed")}
          ariaLabel={t("dev.ports.stat.exposed", { n: all.filter((e) => e.exposed).length })}
          tone={all.some((e) => e.exposed) ? "warn" : "default"}
        />
      </div>
      <SearchField value={query} onChange={setQuery} label={t("dev.ports.search")} placeholder={t("dev.ports.search")} />
      {asked !== null && list !== null && (
        <Panel className="flex-row items-center gap-2 py-2">
          <span className={`inline-flex shrink-0 items-center gap-1 text-[11px] font-semibold ${holder ? "text-danger" : "text-ok"}`}>
            <span aria-hidden="true" className={`size-1.5 rounded-full ${holder ? "bg-danger" : "bg-ok"}`} />
            {holder ? t("dev.ports.busy") : t("dev.ports.free")}
          </span>
          <span className="min-w-0 flex-1 truncate text-[11.5px] text-fg">
            {holder ? t("dev.ports.busyBy", { port: asked, name: holder.name, pid: holder.pid }) : t("dev.ports.freeMsg", { port: asked })}
          </span>
          {holder && (
            <button
              type="button"
              onClick={() => void kill(holder, false)}
              className="canto-hit min-h-[26px] shrink-0 rounded-md border border-danger/25 bg-danger/10 px-2 text-[11px] font-semibold text-danger transition-colors hover:bg-danger/18"
            >
              {t("dev.ports.freeIt")}
            </button>
          )}
          <IconButton
            label={t(favs.includes(asked) ? "dev.ports.removeFav" : "dev.ports.addFav", { port: asked })}
            on={favs.includes(asked)}
            onClick={() => toggleFav(asked)}
          >
            <StarGlyph filled={favs.includes(asked)} />
          </IconButton>
        </Panel>
      )}
      <div role="group" aria-label={t("dev.ports.favorites")} className="flex shrink-0 flex-wrap items-center gap-1">
        {favs.map((p) => (
          <span key={p} className="inline-flex shrink-0 items-center overflow-hidden rounded-md border border-edge/80 bg-ink/35 text-[11px]">
            <button
              type="button"
              onClick={() => setQuery(String(p))}
              className="canto-hit inline-flex min-h-[26px] items-center gap-1.5 pl-2 pr-1 font-mono text-fg transition-colors hover:bg-hover/50"
            >
              <span aria-hidden="true" className={`size-1.5 rounded-full ${busy(p) ? "bg-danger" : "bg-ok"}`} />
              {p}
              <span className="sr-only">{busy(p) ? t("dev.ports.busy") : t("dev.ports.free")}</span>
            </button>
            <button
              type="button"
              aria-label={t("dev.ports.removeFav", { port: p })}
              onClick={() => saveFavs(favs.filter((f) => f !== p))}
              className="canto-hit grid size-6 place-items-center text-faint transition-colors hover:bg-danger/12 hover:text-danger"
            >
              <CrossIcon />
            </button>
          </span>
        ))}
        {favs.length === 0 && (
          <p className="flex items-center gap-1.5 px-0.5 py-0.5 text-[11px] leading-snug text-faint">
            <span className="shrink-0 text-warn" aria-hidden="true">
              <StarGlyph />
            </span>
            {t("dev.ports.favHint")}
          </p>
        )}
      </div>
      <div className="flex shrink-0 flex-wrap items-center gap-1">
        <div role="group" aria-label={t("dev.ports.protocol")} className="flex gap-1">
          {(["all", "TCP", "UDP"] as Proto[]).map((p) => (
            <Chip key={p} on={proto === p} onClick={() => setProto(p)}>
              {p === "all" ? t("dev.ports.all") : p}
            </Chip>
          ))}
        </div>
        <Chip on={onlyDev} onClick={() => setOnlyDev(!onlyDev)}>
          {t("dev.ports.onlyDev")}
        </Chip>
        <span className="flex-1" />
        <IconButton label={t("dev.refresh")} onClick={() => void load()}>
          <RefreshGlyph />
        </IconButton>
        <IconButton label={t("dev.ports.options")} expanded={more} on={more} onClick={() => setMore(!more)}>
          <MoreIcon />
        </IconButton>
      </div>
      {more && (
        <Panel className="flex-row flex-wrap items-center gap-2 py-2">
          <Chip on={group} onClick={() => setGroup(!group)}>
            {t("dev.ports.group")}
          </Chip>
          <label className="ml-auto flex items-center gap-1.5 text-[11px] text-muted">
            {t("dev.ports.sort")}
            <select value={sort} aria-label={t("dev.ports.sort")} onChange={(e) => setSort(e.target.value as PortSort)} className="canto-select h-7 min-w-0">
              {SORTS.map((s) => (
                <option key={s} value={s}>
                  {t(`dev.ports.sort.${s}`)}
                </option>
              ))}
            </select>
          </label>
        </Panel>
      )}
      {list === null ? (
        error ? null : <Skeleton label={t("dev.loading")} rows={4} />
      ) : shown.length === 0 ? (
        empty
      ) : group ? (
        <div className="flex flex-col gap-2.5">
          {groupByProject(shown).map(([name, items]) => (
            <section key={name} className="flex flex-col gap-1.5">
              <GroupLabel>
                {name} · {items.length}
              </GroupLabel>
              <ul className={LIST}>{items.map(row)}</ul>
            </section>
          ))}
        </div>
      ) : (
        <ul className={LIST}>{shown.map(row)}</ul>
      )}
    </>
  );
}
