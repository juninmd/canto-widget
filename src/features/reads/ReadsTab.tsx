import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import FoldBlock from "../../components/FoldBlock";
import { api, errText, type ReadArticle, type ReadsView } from "../../lib/api";
import { useRefreshEvent } from "../../lib/useRefreshEvent";
import { t } from "../../i18n";
import ErrorBanner from "../../components/ErrorBanner";
import ReadCard from "./ReadCard";
import ReadsToolbar from "./ReadsToolbar";
import FeedList, { AddFeed } from "./ReadsFeeds";
import Skeleton from "../../components/Skeleton";
import SearchField from "../../components/SearchField";
import FilterChips from "../../components/FilterChips";
import ViewSwitch from "../../components/ViewSwitch";
import ResultsMeta from "../../components/ResultsMeta";
import DataTable, { type Column } from "../../components/DataTable";
import { useViewPref } from "../../lib/useViewPref";
import { fold, foldIncludes } from "../../lib/fold";
import { LOCALE } from "../../i18n";
import { useQuerySeed } from "../../lib/useQuerySeed";
import { useReadJump } from "./useReadJump";

const VIEWS = ["list", "table"] as const;
type Seen = "unread" | "read";
const columns = (mark: (a: ReadArticle) => void, onError: (m: string) => void): Column<ReadArticle>[] => [
  {
    key: "title",
    label: t("reads.col.title"),
    render: (a) => (
      <button
        type="button"
        title={t("reads.openTitle", { title: a.title })}
        onClick={() => void api.openLink(a.url).catch((e) => onError(String(e)))}
        className={`canto-hit max-w-full truncate text-left hover:underline ${a.unread ? "font-medium text-fg" : "text-muted"}`}
      >
        {a.title}
      </button>
    ),
    sort: (a) => a.title,
  },
  { key: "source", label: t("reads.col.source"), render: (a) => a.source, sort: (a) => a.source },
  {
    key: "date",
    label: t("reads.col.date"),
    render: (a) => (a.published_at ? new Date(a.published_at).toLocaleDateString(LOCALE, { day: "2-digit", month: "short" }) : "—"),
    sort: (a) => a.published_at,
  },
  {
    key: "state",
    label: t("reads.col.state"),
    render: (a) => (
      <button type="button" onClick={() => mark(a)} title={a.unread ? t("reads.markRead") : t("reads.markUnread")} className="canto-hit underline-offset-2 hover:underline">
        {a.unread ? t("reads.state.unread") : t("reads.state.read")}
      </button>
    ),
    sort: (a) => Number(a.unread),
  },
];

/** The RSS/Atom feeds the user added: what is unread, newest first, with thumbnails when the entry has one. */
export default function ReadsTab({ onError, initialQuery, querySeq, initialItem }: { onError: (message: string) => void; initialQuery?: string; querySeq?: number; initialItem?: string }) {
  const [view, setView] = useState<ReadsView | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [query, setQuery] = useState(initialQuery ?? "");
  useQuerySeed(initialQuery, querySeq, setQuery);
  const [seen, setSeen] = useState<Seen | null>(null);
  const [source, setSource] = useState<string | null>(null);
  const [highlight, setHighlight] = useState("");
  const [layout, setLayout] = useViewPref("reads", VIEWS);
  // A mark bumps this too: a snapshot read before it must not undo the mark.
  const seq = useRef(0);
  const load = useCallback(async (force: boolean) => {
    setLoading(true);
    const mine = ++seq.current;
    try {
      const next = await api.readsGet(force);
      if (mine !== seq.current) return;
      setView(next);
      setError("");
    } catch (e) {
      setError(errText(e));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load(false);
  }, [load]);
  useRefreshEvent("reads", () => void load(false));
  useReadJump({ item: initialItem, seq: querySeq, items: view?.items, setQuery, setSeen, setSource, setHighlight });

  // A double click must not mark and unmark the same card: the second click waits for the first answer.
  const marking = useRef(new Set<string>());
  const mark = useCallback(
    async (article: ReadArticle) => {
      if (marking.current.has(article.id)) return;
      marking.current.add(article.id);
      seq.current++;
      try {
        setView(await api.readsMark(article.id, article.unread));
      } catch (e) {
        onError(errText(e));
      } finally {
        marking.current.delete(article.id);
      }
    },
    [onError],
  );
  const markAll = useCallback(async () => {
    if (marking.current.has("*")) return;
    marking.current.add("*");
    seq.current++;
    try {
      setView(await api.readsMarkAll());
    } catch (e) {
      onError(errText(e));
    } finally {
      marking.current.delete("*");
    }
  }, [onError]);
  // DataTable sorts with useMemo keyed on `columns`: a new array each render would re-sort every row.
  const tableColumns = useMemo(() => columns(mark, onError), [mark, onError]);

  const items = view?.items;
  const sources = useMemo(() => [...new Set((items ?? []).map((a) => a.source).filter(Boolean))], [items]);
  const visible = useMemo(() => {
    const needle = fold(query.trim());
    return (items ?? []).filter(
      (a) =>
        (seen === null || a.unread === (seen === "unread")) &&
        (source === null || a.source === source) &&
        (!needle || foldIncludes(a.title, needle) || foldIncludes(a.source, needle) || foldIncludes(a.summary, needle)),
    );
  }, [items, query, seen, source]);

  if (view === null) {
    return error ? <ErrorBanner message={error} onRetry={() => void load(false)} /> : <Skeleton label={t("reads.loading")} rows={4} />;
  }

  const unread = view.items.filter((article) => article.unread).length;
  return (
    <div className="flex h-full flex-col gap-2">
      <ReadsToolbar unread={unread} total={view.items.length} loading={loading} onRefresh={() => void load(true)} onMarkAll={() => void markAll()} />
      {error && <p role="alert" className="text-xs text-danger">{error}</p>}
      {view.feeds.length > 0 && (
        <FoldBlock tab="reads" id="feeds" title={t("fold.reads.feeds")} summary={String(view.feeds.length)}>
          <FeedList view={view} onChanged={setView} onError={onError} />
        </FoldBlock>
      )}
      {view.items.length > 0 && (
        <>
          <div className="flex gap-2">
            <SearchField className="flex-1" value={query} onChange={setQuery} label={t("reads.find.label")} placeholder={t("reads.find.placeholder")} />
            <ViewSwitch value={layout} options={VIEWS} onChange={setLayout} />
          </div>
          <FoldBlock tab="reads" id="filters" title={seen === null && source === null ? t("fold.filters") : `${t("fold.filters")} •`}>
          <FilterChips
            allLabel={t("browse.noFilter")}
            allCount={view.items.length}
            chips={[
              { key: "unread", label: t("reads.filter.unread"), count: unread },
              { key: "read", label: t("reads.filter.read"), count: view.items.length - unread },
            ]}
            value={seen}
            onChange={setSeen}
          />
          {sources.length > 1 && (
            <FilterChips label={t("reads.filter.source")} caption={t("reads.filter.source")} chips={sources.map((name) => ({ key: name, label: name }))} value={source} onChange={setSource} />
          )}
          </FoldBlock>
          <ResultsMeta
            shown={visible.length}
            total={view.items.length}
            filtering={query.trim() !== "" || seen !== null || source !== null}
            onClear={() => {
              setQuery("");
              setSeen(null);
              setSource(null);
            }}
          />
        </>
      )}
      {view.items.length === 0 ? (
        <p className="text-xs text-faint">{view.feeds.length === 0 ? t("reads.empty") : t("reads.emptyItems")}</p>
      ) : visible.length === 0 ? (
        <p className="text-xs text-faint">{t("browse.noResults")}</p>
      ) : layout === "table" ? (
        <div className="min-h-0 flex-1 overflow-y-auto">
          <DataTable label={t("reads.tab")} columns={tableColumns} rows={visible} rowKey={(a) => a.id} selectedKey={highlight} />
        </div>
      ) : (
        <ul className="flex min-h-0 flex-1 flex-col gap-1.5 overflow-y-auto pr-1">
          {visible.map((article, i) => (
            <ReadCard key={article.id} article={article} index={i} onMark={mark} onError={onError} highlight={article.id === highlight} />
          ))}
        </ul>
      )}
      {view.feeds.length === 0 && <AddFeed onAdded={setView} />}
      <p className="text-[10px] text-faint">{t("reads.source")}</p>
    </div>
  );
}

