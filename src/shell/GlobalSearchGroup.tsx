import { t } from "../i18n";
import { highlight } from "../lib/highlight";
import type { SearchHit } from "./globalSearchHit";

type GroupProps = { title: string; more?: number; onOpen: () => void; children: React.ReactNode };

/** One source of results: the title opens its tab, every row opens its exact item and is reachable with the arrows. */
export function Group({ title, more, onOpen, children }: GroupProps) {
  return (
    <section className="mb-3 last:mb-0">
      <button
        type="button"
        data-row="group"
        onClick={onOpen}
        className="mb-1 text-[11px] font-semibold uppercase tracking-wider text-faint hover:text-accent-text"
      >
        {title} →
      </button>
      <ul className="divide-y divide-edge rounded-lg border border-edge bg-ink/40">{children}</ul>
      {!!more && <p className="mt-1 px-1 text-[11px] text-faint">{t("search.more", { n: more })}</p>}
    </section>
  );
}

export function Row({
  text,
  query,
  mask,
  hit,
  first = false,
  onOpen,
}: {
  text: string;
  query: string;
  mask: string;
  hit: SearchHit;
  /** Enter opens the first result: it keeps a subtle highlight so the keyboard path is visible. */
  first?: boolean;
  onOpen: (hit: SearchHit) => void;
}) {
  return (
    <li>
      <button
        type="button"
        data-row="result"
        data-hit={hit.tab}
        data-first-result={first ? "" : undefined}
        onClick={() => onOpen(hit)}
        aria-label={text}
        className={`flex w-full items-center gap-2 px-2.5 py-1.5 text-left text-xs text-fg hover:bg-hover focus-visible:bg-hover ${first ? "bg-accent/10" : ""} ${mask}`}
      >
        <span className="min-w-0 flex-1 truncate">{highlight(text, query)}</span>
        <span aria-hidden="true" className="shrink-0 font-mono text-[10px] text-faint">↵</span>
      </button>
    </li>
  );
}
