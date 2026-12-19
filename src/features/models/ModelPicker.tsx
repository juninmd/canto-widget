import { useEffect, useId, useRef, useState } from "react";
import type { ModelRow } from "../../lib/api";
import { MAX_PICK, PRESETS, SERIES, preset } from "./compareMetrics";
import { formatScore } from "./models";
import { t } from "../../i18n";

type Props = { rows: readonly ModelRow[]; picked: readonly ModelRow[]; onChange: (ids: string[]) => void };

/** The picked models as colored chips, a search to add one more, and one-tap sets for the usual questions. */
export default function ModelPicker({ rows, picked, onChange }: Props) {
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const [active, setActive] = useState(0);
  const box = useRef<HTMLSpanElement>(null);
  const addRef = useRef<HTMLButtonElement>(null);
  const listId = useId();
  const ids = picked.map((r) => r.id);

  useEffect(() => {
    if (!open) return;
    const close = (e: MouseEvent) => {
      if (!box.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, [open]);

  useEffect(() => setActive(0), [q, open]);

  const needle = q.trim().toLowerCase();
  const options = rows.filter((r) => !ids.includes(r.id) && `${r.name} ${r.creator}`.toLowerCase().includes(needle)).slice(0, 30);

  function add(id: string) {
    onChange([...ids, id]);
    setQ("");
    setOpen(false);
  }

  function close() {
    setOpen(false);
    setQ("");
    addRef.current?.focus();
  }

  return (
    <div className="flex shrink-0 flex-col gap-1.5">
      <div className="flex flex-wrap items-center gap-1.5">
        {picked.map((r, i) => (
          <span
            key={r.id}
            className="canto-pop flex max-w-full items-center gap-1.5 rounded-full border border-edge bg-ink/60 py-0.5 pr-0.5 pl-2 text-[11px] font-medium text-fg"
          >
            <i aria-hidden="true" className="size-2 shrink-0 rounded-full" style={{ background: SERIES[i] }} />
            <span className="truncate">{r.name}</span>
            <button
              type="button"
              onClick={() => onChange(ids.filter((x) => x !== r.id))}
              aria-label={t("models.cmp.remove", { name: r.name })}
              className="canto-hit grid size-6 shrink-0 place-items-center rounded-full text-faint transition-colors hover:bg-hover hover:text-fg"
            >
              ×
            </button>
          </span>
        ))}
        {picked.length < MAX_PICK && (
          <span
            ref={box}
            className="relative"
            onBlur={(e) => {
              if (!e.currentTarget.contains(e.relatedTarget as Node)) setOpen(false);
            }}
          >
            <button
              ref={addRef}
              type="button"
              onClick={() => setOpen((o) => !o)}
              aria-expanded={open}
              aria-haspopup="listbox"
              className="canto-hit rounded-full border border-dashed border-edge bg-ink/40 px-2.5 py-1 text-[11px] text-muted transition-colors hover:border-line hover:bg-hover hover:text-fg"
            >
              {t("models.cmp.add")}
            </button>
            {open && (
              <div className="canto-unfold absolute top-full left-0 z-20 mt-1.5 w-60 rounded-xl border border-edge bg-panel p-1.5 shadow-[var(--shadow-raised)]">
                <input
                  autoFocus
                  role="combobox"
                  aria-expanded={open}
                  aria-controls={listId}
                  aria-activedescendant={options[active] ? `${listId}-${active}` : undefined}
                  aria-label={t("models.cmp.search")}
                  aria-autocomplete="list"
                  autoComplete="off"
                  value={q}
                  onChange={(e) => setQ(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Escape") {
                      e.preventDefault();
                      e.stopPropagation();
                      close();
                    } else if (e.key === "ArrowDown") {
                      e.preventDefault();
                      setActive((a) => Math.min(Math.max(0, options.length - 1), a + 1));
                    } else if (e.key === "ArrowUp") {
                      e.preventDefault();
                      setActive((a) => Math.max(0, a - 1));
                    } else if (e.key === "Enter") {
                      e.preventDefault();
                      const pick = options[active] ?? options[0];
                      if (pick) add(pick.id);
                    }
                  }}
                  placeholder={t("models.cmp.search")}
                  className="canto-field mb-1 w-full px-2 py-1 text-[11.5px]"
                />
                <div id={listId} role="listbox" aria-label={t("models.cmp.add")} className="flex max-h-52 flex-col overflow-y-auto">
                  {options.length === 0 ? (
                    <span className="px-2 py-1.5 text-[11px] text-faint">{t("models.cmp.none")}</span>
                  ) : (
                    options.map((r, i) => (
                      <button
                        key={r.id}
                        id={`${listId}-${i}`}
                        type="button"
                        role="option"
                        aria-selected={i === active}
                        onMouseEnter={() => setActive(i)}
                        onClick={() => add(r.id)}
                        className={`canto-hit flex shrink-0 items-center justify-between gap-2 rounded-md px-2 py-1.5 text-left text-[11.5px] text-fg transition-colors ${
                          i === active ? "bg-hover" : ""
                        }`}
                      >
                        <span className="truncate">{r.name}</span>
                        <span className="shrink-0 font-mono text-[10.5px] text-faint tabular-nums">
                          {r.creator} · {formatScore(r.score)}
                        </span>
                      </button>
                    ))
                  )}
                </div>
              </div>
            )}
          </span>
        )}
      </div>
      <div className="flex flex-wrap items-center gap-1 text-[10.5px]">
        <span className="mr-0.5 text-faint">{t("models.cmp.presets")}</span>
        {PRESETS.map((p) => {
          const set = preset(rows, p);
          if (set.length < 2) return null;
          return (
            <button
              key={p}
              type="button"
              onClick={() => onChange(set)}
              className="canto-hit rounded-md border border-edge bg-ink/40 px-2 py-px text-muted transition-colors hover:bg-hover hover:text-fg"
            >
              {t(`models.cmp.preset.${p}`)}
            </button>
          );
        })}
        {picked.length > 0 && (
          <button
            type="button"
            onClick={() => onChange([])}
            className="canto-hit rounded-md border border-edge bg-ink/40 px-2 py-px text-muted transition-colors hover:bg-hover hover:text-fg"
          >
            {t("models.cmp.clear")}
          </button>
        )}
      </div>
    </div>
  );
}
