import { useRef, type ReactNode, type RefObject } from "react";
import { t } from "../i18n";
import { CrossIcon, SearchIcon } from "./Icons";

type Props = {
  value: string;
  onChange: (value: string) => void;
  label: string;
  placeholder: string;
  /** Marks the field for the global "/" shortcut; only one per tab. */
  shortcut?: boolean;
  className?: string;
  /** Shorter field for dense toolbars. */
  compact?: boolean;
  maxLength?: number;
  /** Extra content under the field inside the same component (e.g. a search result live region). */
  footer?: ReactNode;
  /** Lets a tab that walks into its list focus the field again from the list. */
  inputRef?: RefObject<HTMLInputElement | null>;
  /** Down arrow from the field: the tab moves focus into its list. */
  onArrowDown?: () => void;
  /** The results list the field drives while focus stays in it: the list's id and the chosen option's. */
  listbox?: { id: string; active?: string };
};

/** The search box every list tab shares: magnifier, clear button, Esc clears, Down enters the list. */
export default function SearchField({
  value,
  onChange,
  label,
  placeholder,
  shortcut = true,
  className = "",
  compact = false,
  maxLength,
  footer,
  inputRef,
  onArrowDown,
  listbox,
}: Props) {
  const own = useRef<HTMLInputElement>(null);
  const ref = inputRef ?? own;
  return (
    <div className={`min-w-0 ${className}`}>
      <div className="relative">
        <span aria-hidden="true" className="canto-lupa pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-faint">
          <SearchIcon />
        </span>
        <input
          ref={ref}
          type="search"
          value={value}
          data-shortcut={shortcut ? "search" : undefined}
          aria-label={label}
          {...(listbox && { role: "combobox", "aria-autocomplete": "list" as const, "aria-expanded": listbox.active !== undefined, "aria-controls": listbox.id, "aria-activedescendant": listbox.active })}
          placeholder={placeholder}
          autoComplete="off"
          maxLength={maxLength}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Escape" && value) {
              e.preventDefault();
              e.stopPropagation();
              onChange("");
            } else if (e.key === "ArrowDown" && onArrowDown) {
              e.preventDefault();
              onArrowDown();
            }
          }}
          className={`canto-field w-full ${compact ? "py-1.5" : "py-2"} pl-9 pr-8 text-sm [&::-webkit-search-cancel-button]:hidden`}
        />
        {value && (
          <button
            type="button"
            aria-label={t("browse.search.clear")}
            title={t("browse.search.clear")}
            onClick={() => {
              onChange("");
              ref.current?.focus();
            }}
            className="canto-hit absolute right-1.5 top-1/2 grid size-6 -translate-y-1/2 place-items-center rounded-full text-muted hover:bg-hover hover:text-fg"
          >
            <CrossIcon />
          </button>
        )}
      </div>
      {footer}
    </div>
  );
}
