import { useRef } from "react";
import type { AgendaItem } from "../lib/api";
import useModalFocus from "../components/useModalFocus";
import { fold, foldIncludes } from "../lib/fold";
import { t } from "../i18n";
import GlobalSearchResults from "./GlobalSearchResults";
import type { SearchHit, SearchTarget } from "./globalSearchHit";
import { useGlobalSearch } from "./useGlobalSearch";

export type { SearchTarget } from "./globalSearchHit";

type Props = {
  today: string;
  privacy: boolean;
  /** Today's events as the agenda already loaded them: searching them costs no Google call. */
  agenda?: readonly AgendaItem[];
  onNavigate: (target: SearchTarget, query: string, hit?: SearchHit) => void;
  onClose: () => void;
  onError: (m: string) => void;
};

/** Debounced local search across every tab's sources: open with Ctrl+K, jump straight to the exact item. */
export default function GlobalSearch({ today, privacy, agenda = [], onNavigate, onClose, onError }: Props) {
  const { query, setQuery, results, settled } = useGlobalSearch(today, onError);
  const input = useRef<HTMLInputElement>(null);
  const dialog = useModalFocus<HTMLDivElement>({ onClose, initialFocus: input });
  const mask = privacy ? "blur-sm select-none" : "";
  const q = query.trim();
  const low = fold(q);
  const events = low ? agenda.filter((e) => foldIncludes(e.title, low)) : [];
  const hasResults = !!(
    results.tasks.length || results.otherTasks.length || results.notes.length || results.clips.length ||
    results.transcripts.length || results.repos.length || results.routines.length || results.alerts.length ||
    results.reads.length || results.mails.length || results.files.length || results.contacts.length || events.length
  );
  const empty = !!q && !hasResults && settled === q;

  /** Arrows walk the input and then every result; group headers stay reachable with Tab and the mouse. */
  function walk(e: React.KeyboardEvent) {
    const step = { ArrowDown: 1, ArrowUp: -1 }[e.key];
    if (!step) return;
    const stops = [input.current, ...(dialog.current?.querySelectorAll<HTMLElement>('[data-row="result"]') ?? [])];
    const at = stops.indexOf(document.activeElement as HTMLElement);
    e.preventDefault();
    stops[Math.min(Math.max(at + step, 0), stops.length - 1)]?.focus();
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={t("search.label")}
      ref={dialog}
      onKeyDown={walk}
      className="absolute inset-0 z-40 flex flex-col gap-3 rounded-2xl bg-panel p-4 text-fg motion-safe:animate-surgir motion-reduce:animate-fade"
    >
      <input
        ref={input}
        type="search"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        onKeyDown={(e) => {
          if (e.key !== "Enter") return;
          e.preventDefault();
          dialog.current?.querySelector<HTMLElement>('[data-row="result"]')?.click();
        }}
        placeholder={t("search.placeholder")}
        aria-label={t("search.label")}
        className="canto-field px-3 py-1.5 text-sm"
      />

      <div className="-mx-1 min-h-0 flex-1 overflow-y-auto px-1">
        {!q ? (
          <p className="px-1 text-xs text-muted">{t("search.hint")}</p>
        ) : (
          <GlobalSearchResults query={q} results={results} events={events} mask={mask} onNavigate={onNavigate} />
        )}
        <p role="status" className={empty ? "px-1 text-xs text-muted" : "sr-only"}>{empty ? t("search.empty") : ""}</p>
      </div>
      <p className="text-[11px] text-faint">{t("search.hintKeys")}</p>
    </div>
  );
}
