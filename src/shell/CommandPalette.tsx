import { Fragment, useEffect, useMemo, useRef, useState } from "react";
import { rankCommands, type PaletteCommand } from "./palette";
import { loadRecent, rememberRecent } from "./paletteRecent";
import { t } from "../i18n";
import useModalFocus from "../components/useModalFocus";

type Props = {
  commands: readonly PaletteCommand[];
  onRun: (cmd: PaletteCommand) => void;
  onClose: () => void;
};

const optionId = (id: string) => `paleta-${id.replace(/\W/g, "-")}`;

/** WAI-ARIA combobox + listbox: focus stays in the input, arrows move `aria-activedescendant`. */
export default function CommandPalette({ commands, onRun, onClose }: Props) {
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const [recent] = useState(loadRecent);
  const input = useRef<HTMLInputElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const dialog = useModalFocus<HTMLDivElement>({ onClose, initialFocus: input });
  const results = useMemo(() => rankCommands(commands, query, recent), [commands, query, recent]);
  const recentSet = new Set(recent);
  // Only an empty query groups the recents; typing ranks them among the matches instead.
  const recentCount = query.trim() ? 0 : results.filter((cmd) => recentSet.has(cmd.id)).length;
  const current = results[Math.min(active, results.length - 1)];

  useEffect(() => {
    if (current) list.current?.querySelector(`#${optionId(current.id)}`)?.scrollIntoView?.({ block: "nearest" });
  }, [current]);

  function run(cmd: PaletteCommand) {
    rememberRecent(cmd.id);
    onRun(cmd);
  }

  function onKeyDown(e: React.KeyboardEvent) {
    const n = results.length;
    const move = { ArrowDown: 1, ArrowUp: -1 }[e.key];
    if (move !== undefined && n > 0) {
      e.preventDefault();
      setActive((i) => (Math.min(i, n - 1) + move + n) % n);
    } else if (e.key === "Home" || e.key === "End") {
      e.preventDefault();
      setActive(e.key === "Home" ? 0 : n - 1);
    } else if (e.key === "Enter") {
      e.preventDefault();
      if (current) run(current);
    }
  }

  return (
    <div
      ref={dialog}
      role="dialog"
      aria-modal="true"
      aria-label={t("palette.label")}
      onKeyDown={onKeyDown}
      className="absolute inset-0 z-40 flex flex-col gap-3 rounded-2xl bg-panel p-4 text-fg motion-safe:animate-surgir motion-reduce:animate-fade"
    >
      <input
        ref={input}
        type="text"
        role="combobox"
        aria-expanded={results.length > 0}
        aria-controls="paleta-lista"
        aria-autocomplete="list"
        aria-activedescendant={current ? optionId(current.id) : undefined}
        aria-label={t("palette.label")}
        value={query}
        onChange={(e) => {
          setQuery(e.target.value);
          setActive(0);
        }}
        placeholder={t("palette.placeholder")}
        className="canto-field px-3 py-1.5 text-sm"
      />
      <ul
        ref={list}
        id="paleta-lista"
        role="listbox"
        aria-label={t("palette.results")}
        className="-mx-1 min-h-0 flex-1 overflow-y-auto px-1"
      >
        {results.map((cmd, i) => (
          <Fragment key={cmd.id}>
            {recentCount > 0 && i === 0 && (
              <li role="presentation" className="px-2.5 pb-1 pt-0.5 text-[11px] font-semibold uppercase tracking-wider text-faint">
                {t("palette.recent")}
              </li>
            )}
            {recentCount > 0 && i === recentCount && recentCount < results.length && (
              <li role="presentation" aria-hidden="true" className="my-1 h-px bg-edge" />
            )}
            <li
              id={optionId(cmd.id)}
              role="option"
              aria-selected={cmd === current}
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => run(cmd)}
              className={`flex cursor-pointer items-center justify-between gap-3 rounded-lg px-2.5 py-1.5 text-xs ${
                cmd === current ? "bg-edge text-fg" : "text-muted hover:text-fg"
              }`}
            >
              <span className="min-w-0 truncate">{cmd.title}</span>
              {cmd.keys && (
                <span className="shrink-0 text-[11px] text-faint" aria-hidden="true">
                  {cmd.keys.join("+")}
                </span>
              )}
            </li>
          </Fragment>
        ))}
      </ul>
      {/* Always mounted: a live region only announces text that appears after it exists. */}
      <p role="status" className={results.length === 0 ? "px-1 text-xs text-muted" : "sr-only"}>
        {results.length === 0 ? t("palette.empty") : ""}
      </p>
      <p className="text-[11px] text-faint">{t("palette.hint")}</p>
    </div>
  );
}
