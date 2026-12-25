import { useEffect, useMemo, useRef, useState } from "react";
import { t } from "../../i18n";
import type { ForgeItem } from "../../lib/api";
import useModalFocus from "../../components/useModalFocus";
import SearchField from "../../components/SearchField";
import { fold, foldIncludes } from "../../lib/fold";

type Props = { items: ForgeItem[]; onPick: (item: ForgeItem) => void; onClose: () => void };

const LIST = "forge-jump-list";

/** "/": jump to any loaded PR, MR or issue by title, repo or number; focus stays in the field, the arrows move the choice. */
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
  const chosen = useRef<HTMLLIElement>(null);
  useEffect(() => void chosen.current?.scrollIntoView?.({ block: "nearest" }), [at, found]);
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
            listbox={{ id: LIST, active: found[at] && `${LIST}-${at}` }}
          />
        </div>
        <ul id={LIST} role="listbox" aria-label={t("forge.search.open")} className="m-0 max-h-72 list-none overflow-y-auto p-1">
          {found.map((it, k) => (
            <li
              key={it.url}
              ref={k === at ? chosen : undefined}
              id={`${LIST}-${k}`}
              role="option"
              aria-selected={k === at}
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => onPick(it)}
              className={`canto-hit flex cursor-pointer items-center gap-2 rounded-lg px-2.5 py-1.5 text-xs ${k === at ? "bg-accent/15" : "hover:bg-hover"}`}
            >
              <span className="min-w-0 flex-1 truncate text-fg">{it.title}</span>
              <span className="shrink-0 font-mono text-xs text-faint">{it.reference}</span>
            </li>
          ))}
        </ul>
        <p role="status" className={found.length === 0 ? "m-0 px-3 pb-3 pt-1 text-center text-xs text-faint" : "sr-only"}>
          {found.length === 0 ? t("forge.search.empty") : ""}
        </p>
      </div>
    </div>
  );
}
