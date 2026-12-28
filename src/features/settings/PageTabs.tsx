import type { KeyboardEvent } from "react";
import { t } from "../../i18n";
import type { PageId } from "./settingsGroups";

type Props = { label: string; pages: { id: PageId; title: string }[]; value: PageId; onChange: (id: PageId) => void };

/** Second row of a long tab: one page at a time. One Tab stop, the arrows move the choice along with the focus. */
export default function PageTabs({ label, pages, value, onChange }: Props) {
  function onArrows(e: KeyboardEvent<HTMLDivElement>) {
    const i = pages.findIndex((p) => p.id === value);
    const n = pages.length;
    const to = { ArrowRight: (i + 1) % n, ArrowLeft: (i - 1 + n) % n, Home: 0, End: n - 1 }[e.key];
    if (to === undefined) return;
    e.preventDefault();
    onChange(pages[to].id);
    (e.currentTarget.children[to] as HTMLElement).focus();
  }
  return (
    <div role="tablist" aria-label={t("settings.pages", { tab: label })} onKeyDown={onArrows} className="flex flex-wrap gap-1.5 pt-2">
      {pages.map((p) => (
        <button
          key={p.id}
          type="button"
          role="tab"
          aria-selected={p.id === value}
          tabIndex={p.id === value ? 0 : -1}
          onClick={() => onChange(p.id)}
          className={`canto-hit min-h-[26px] rounded-full border px-2.5 py-0.5 text-xs transition-colors ${
            p.id === value ? "border-accent bg-accent/12 font-medium text-fg" : "border-edge bg-ink/40 text-muted hover:border-line hover:text-fg"
          }`}
        >
          {p.title}
        </button>
      ))}
    </div>
  );
}
