import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import type { RepoInfo } from "../../lib/api";
import type { Forge } from "./forge";
import type { Row } from "./repos";
import { offsetsOf, scrollToRow, windowRange } from "./virtual";
import { useRepoAvatars } from "./useRepoAvatars";
import RepoIcon from "./RepoIcon";
import { timeAgo } from "../../lib/time";
import { t } from "../../i18n";
import { ChevronGlyph, ForkGlyph, IssueGlyph, StarGlyph } from "./ForgeIcons";

const GROUP_H = 30;
// A repository card is as tall as its parts: name line, description (two lines when there is one), meta line, topics.
const REPO_NAME_H = 20;
const REPO_DESC_H = 32;
const REPO_LINE_H = 16;
const REPO_TOPICS_H = 20;
const REPO_GAP = 2;
const REPO_CHROME = 14;
const INDENT = 14;
const OVERSCAN = 6;
const TOPICS_SHOWN = 4;
/** Before the first measurement (and where there is no layout, as in tests) a screenful is assumed. */
const FALLBACK_VIEWPORT = 480;

const hasMeta = (r: RepoInfo) => !!r.language || r.forks > 0 || r.open_issues > 0;
export function repoHeight(r: RepoInfo): number {
  const parts = [REPO_NAME_H, r.description ? REPO_DESC_H : REPO_LINE_H, ...(hasMeta(r) ? [REPO_LINE_H] : []), ...(r.topics.length > 0 ? [REPO_TOPICS_H] : [])];
  return parts.reduce((a, b) => a + b, 0) + (parts.length - 1) * REPO_GAP + REPO_CHROME;
}
const heightOf = (row: Row) => (row.kind === "group" ? GROUP_H : repoHeight(row.repo));
const domId = (key: string) => `rr-${key || "root"}`;
const TAG = "shrink-0 rounded-full bg-edge px-1.5 text-xs leading-4 text-muted";

type Props = {
  forge: Forge;
  rows: Row[];
  /** Flat list: the name carries its group (`acme/atlas`) because there is no group row above it. */
  flat: boolean;
  selected: string | null;
  label: string;
  onToggle: (key: string) => void;
  onSelect: (repo: RepoInfo) => void;
  /** The topic the list is narrowed to; its chip stands out on every card. */
  topic?: string | null;
};

/**
 * Groups and repositories as a windowed tree: however long the list (thousands of groups and repositories), only
 * the rows near the viewport exist in the DOM. One tab stop; the arrows walk the rows, Right/Left open and close
 * a group, Enter or Space opens it or shows the repository's details.
 */
export default function RepoTree({ forge, rows, flat, selected, label, onToggle, onSelect, topic = null }: Props) {
  const box = useRef<HTMLDivElement>(null);
  const [top, setTop] = useState(0);
  const [height, setHeight] = useState(FALLBACK_VIEWPORT);
  const [active, setActive] = useState<string | null>(null);
  const [focused, setFocused] = useState(false);

  const offsets = useMemo(() => offsetsOf(rows.map(heightOf)), [rows]);
  const total = offsets[offsets.length - 1];

  useLayoutEffect(() => {
    const el = box.current;
    if (!el) return;
    const measure = () => el.clientHeight > 0 && setHeight(el.clientHeight);
    measure();
    if (typeof ResizeObserver === "undefined") return;
    const watch = new ResizeObserver(measure);
    watch.observe(el);
    return () => watch.disconnect();
  }, []);

  // A new list (a search, a sort, a group closed) can be shorter than where the user was scrolled to.
  useEffect(() => {
    const el = box.current;
    if (el && el.scrollTop > Math.max(0, total - height)) {
      el.scrollTop = Math.max(0, total - height);
      setTop(el.scrollTop);
    }
  }, [total, height]);

  const [start, end] = windowRange(offsets, top, height, OVERSCAN);
  const visible = rows.slice(start, end);
  const icons = useRepoAvatars(
    forge,
    visible.flatMap((r) => (r.kind === "group" ? [r.avatar] : [r.repo.avatar_url])).filter(Boolean),
  );

  const index = Math.max(0, active === null ? -1 : rows.findIndex((r) => r.key === active));
  const current = rows[index] as Row | undefined;

  function go(i: number) {
    const next = rows[Math.max(0, Math.min(rows.length - 1, i))];
    if (!next) return;
    setActive(next.key);
    const el = box.current;
    if (el) {
      const to = scrollToRow(offsets, Math.max(0, Math.min(rows.length - 1, i)), el.scrollTop, height);
      if (to !== el.scrollTop) {
        el.scrollTop = to;
        setTop(to);
      }
    }
  }

  function press(row: Row) {
    setActive(row.key);
    if (row.kind === "group") onToggle(row.key);
    else onSelect(row.repo);
  }

  function onKeyDown(e: React.KeyboardEvent) {
    if (!current) return;
    const group = current.kind === "group" ? current : null;
    switch (e.key) {
      case "ArrowDown":
        go(index + 1);
        break;
      case "ArrowUp":
        go(index - 1);
        break;
      case "Home":
        go(0);
        break;
      case "End":
        go(rows.length - 1);
        break;
      case "PageDown":
        go(index + 8);
        break;
      case "PageUp":
        go(index - 8);
        break;
      case "ArrowRight":
        if (group && !group.open) onToggle(group.key);
        else if (group) go(index + 1);
        break;
      case "ArrowLeft":
        if (group?.open) onToggle(group.key);
        else {
          // The parent is the nearest group above that sits one level out.
          for (let i = index - 1; i >= 0; i--) {
            const r = rows[i];
            if (r.kind === "group" && r.depth < current.depth) {
              go(i);
              break;
            }
          }
        }
        break;
      case "Enter":
      case " ":
        press(current);
        break;
      default:
        return;
    }
    e.preventDefault();
  }

  return (
    <div
      ref={box}
      role="tree"
      tabIndex={0}
      aria-label={label}
      aria-activedescendant={focused && current ? domId(current.key) : undefined}
      onScroll={(e) => setTop(e.currentTarget.scrollTop)}
      onKeyDown={onKeyDown}
      onFocus={() => setFocused(true)}
      onBlur={() => setFocused(false)}
      className="min-h-0 flex-1 overflow-y-auto rounded-lg pr-1 outline-none focus-visible:ring-1 focus-visible:ring-accent-text"
    >
      <div role="none" className="relative" style={{ height: total }}>
        {visible.map((row, k) => {
          const i = start + k;
          const place = { top: offsets[i], height: heightOf(row), paddingLeft: row.depth * INDENT };
          const mark = focused && row.key === current?.key ? "outline outline-1 -outline-offset-1 outline-accent-text" : "";
          if (row.kind === "group") {
            const name = row.key === "" ? t("forge.repos.root") : row.name;
            return (
              <div
                key={`g:${row.key}`}
                id={domId(row.key)}
                role="treeitem"
                aria-level={row.depth + 1}
                aria-expanded={row.open}
                aria-label={t("forge.repos.groupLabel", { name, n: row.count })}
                onClick={() => press(row)}
                style={place}
                className={`absolute inset-x-0 flex cursor-pointer items-center gap-1.5 rounded-md px-1 text-xs font-semibold uppercase tracking-wide text-muted hover:text-fg ${mark}`}
              >
                <span aria-hidden="true" className={`inline-flex transition-transform ${row.open ? "rotate-90" : ""}`}>
                  <ChevronGlyph />
                </span>
                <RepoIcon src={icons(row.avatar)} name={name} size="sm" />
                <span className="min-w-0 truncate">{name}</span>
                <span className="rounded-full bg-edge px-1.5 text-xs font-normal normal-case text-faint">{row.count}</span>
              </div>
            );
          }
          const r = row.repo;
          const open = selected === row.key;
          return (
            <div
              key={`r:${row.key}`}
              id={domId(row.key)}
              role="treeitem"
              aria-level={row.depth + 1}
              aria-selected={open}
              aria-label={r.full_name}
              onClick={() => press(row)}
              style={{ ...place, paddingBottom: 4 }}
              className="absolute inset-x-0 cursor-pointer"
            >
              <div className={`flex h-full min-w-0 flex-col justify-center gap-0.5 rounded-lg border px-2.5 py-1 transition-colors ${open ? "border-accent-text bg-ink" : "border-edge bg-ink/60 hover:border-line hover:bg-ink"} ${mark}`}>
                <div className="flex min-w-0 items-center gap-1.5">
                  <RepoIcon src={icons(r.avatar_url)} name={r.name} />
                  <span className="min-w-0 flex-1 truncate text-sm font-semibold text-fg">{flat ? r.full_name : r.name}</span>
                  {r.private && <span className={TAG}>{t("forge.repos.private")}</span>}
                  {r.fork && <span className={TAG}>{t("forge.repos.fork")}</span>}
                  {r.archived && <span className={TAG}>{t("forge.repos.archived")}</span>}
                  <span className="inline-flex shrink-0 items-center gap-1 text-xs text-muted" title={t("forge.repos.stars", { n: r.stars })}>
                    <StarGlyph filled /> {r.stars}
                  </span>
                  <span className="w-9 shrink-0 text-right text-xs text-faint">{r.updated_at && timeAgo(r.updated_at)}</span>
                </div>
                <div className={`text-xs leading-4 ${r.description ? "line-clamp-2 h-8 text-muted" : "truncate text-faint"}`}>{r.description || t("forge.repos.noDescription")}</div>
                {hasMeta(r) && (
                  <div className="flex min-w-0 items-center gap-2.5 truncate text-xs leading-4 text-faint">
                    {r.language && (
                      <span className="inline-flex items-center gap-1">
                        <i aria-hidden="true" className="size-1.5 rounded-full bg-accent-text/70" />
                        {r.language}
                      </span>
                    )}
                    {r.forks > 0 && <span className="inline-flex items-center gap-1" title={t("forge.repos.forks", { n: r.forks })}><ForkGlyph /> {r.forks}</span>}
                    {r.open_issues > 0 && <span className="inline-flex items-center gap-1" title={t("forge.repos.issues", { n: r.open_issues })}><IssueGlyph /> {r.open_issues}</span>}
                  </div>
                )}
                {r.topics.length > 0 && (
                  <div className="flex h-5 min-w-0 items-center gap-1 overflow-hidden">
                    {r.topics.slice(0, TOPICS_SHOWN).map((name) => (
                      <span key={name} className={`shrink-0 truncate rounded-full px-1.5 text-xs ${name === topic ? "bg-accent font-semibold text-on-accent" : "bg-accent/15 text-accent-text"}`}>
                        {name}
                      </span>
                    ))}
                    {r.topics.length > TOPICS_SHOWN && <span className="shrink-0 text-xs text-faint">+{r.topics.length - TOPICS_SHOWN}</span>}
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
