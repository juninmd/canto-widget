import { useMemo, useRef, useState } from "react";
import { t } from "../../i18n";
import type { ForgeItem } from "../../lib/api";
import useModalFocus from "../../components/useModalFocus";
import SearchField from "../../components/SearchField";
import { fold, foldIncludes } from "../../lib/fold";

type Props = { items: ForgeItem[]; onPick: (item: ForgeItem) => void; onClose: () => void };

/** Ctrl+K: jump to any loaded PR, MR or issue by title, repo or number. */
export default function ForgeSearch({ items, onPick, onClose }: Props) {
  const [q, setQ] = useState("");
  const [sel, setSel] = useState(0);
  const input = useRef<HTMLInputElement>(null);
  const dialog = useModalFocus<HTMLDivElement>({ onClose, initialFocus: input });
  const found = useMemo(() => {
    const s = fold(q.trim());
    return items.filter((it) => !s || foldIncludes(`${it.title} ${it.reference}`, s)).slice(0, 30);
  }, [items, q]);
  const at = Math.min(sel, Math.max(0, found.length - 1));
  function onKey(e: React.KeyboardEvent) {
    if (e.key === "ArrowDown") (e.preventDefault(), setSel(Math.min(found.length - 1, at + 1)));
    else if (e.key === "ArrowUp") (e.preventDefault(), setSel(Math.max(0, at - 1)));
    else if (e.key === "Enter" && found[at]) onPick(found[at]);
  }
  return (
    <div className="absolute inset-0 z-20 flex items-start justify-center bg-scrim/50 p-3 pt-10" onMouseDown={onClose}>
      <div ref={dialog} role="dialog" aria-modal="true" aria-label={t("forge.search.label")} onKeyDown={onKey} onMouseDown={(e) => e.stopPropagation()} className="w-full max-w-md overflow-hidden rounded-xl border border-edge bg-panel shadow-raised">
        <div className="border-b border-edge p-2">
          <SearchField
            value={q}
            onChange={(v) => (setQ(v), setSel(0))}
            label={t("forge.search.label")}
            placeholder={t("forge.search.placeholder")}
            shortcut={false}
            inputRef={input}
          />
        </div>
        <ul className="m-0 max-h-72 list-none overflow-y-auto p-1">
          {found.length === 0 && <li className="px-3 py-3 text-center text-xs text-faint">{t("forge.search.empty")}</li>}
          {found.map((it, k) => (
            <li key={it.url}>
              <button type="button" onClick={() => onPick(it)} className={`canto-hit flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-left text-xs ${k === at ? "bg-accent/15" : "hover:bg-hover"}`}>
                <span className="min-w-0 flex-1 truncate text-fg">{it.title}</span>
                <span className="shrink-0 font-mono text-xs text-faint">{it.reference}</span>
              </button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
