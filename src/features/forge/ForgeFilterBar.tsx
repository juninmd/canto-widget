import { useState } from "react";
import type { ForgeFilter } from "../../lib/api";
import type { ReactNode } from "react";
import type { Forge } from "./forge";
import { t } from "../../i18n";
import { SearchIcon } from "../../components/Icons";
import ForgeSortMenu from "./ForgeSortMenu";

type Props = { forge: Forge; filter: ForgeFilter; onApply: (f: ForgeFilter) => void; /** Controls that share the search row (filters button, layout). */ trailing?: ReactNode; /** The typed text, owned by the board so the kind chips apply it too. */ text: string; onText: (v: string) => void };

/** Text only searches on Enter: on GitHub each search costs up to 6 of the 30 search calls per minute. */
export default function ForgeFilterBar({ forge, filter, onApply, trailing, text, onText }: Props) {
  const [focused, setFocused] = useState(false);
  const hint = focused || text.trim() !== filter.text;
  const apply = (patch: Partial<ForgeFilter>) => onApply({ ...filter, text: text.trim(), ...patch });

  return (
    <div className="flex flex-col gap-1">
      <div className="flex items-center gap-1.5">
        <form
          role="search"
          onSubmit={(e) => {
            e.preventDefault();
            apply({});
          }}
          className="min-w-[7rem] flex-1"
        >
          <div className="relative min-w-0">
            <button
              type="submit"
              aria-label={t("forge.filter")}
              title={t("forge.filter")}
              className="canto-hit absolute left-1 top-1/2 grid size-6 -translate-y-1/2 place-items-center rounded-md text-faint hover:bg-hover hover:text-fg"
            >
              <SearchIcon />
            </button>
            <input
              type="search"
              value={text}
              onChange={(e) => onText(e.target.value)}
              maxLength={120}
              data-shortcut="search"
              onFocus={() => setFocused(true)}
              onBlur={() => setFocused(false)}
              aria-describedby={hint ? "forge-filter-hint" : undefined}
              aria-label={t("forge.filterLabel")}
              placeholder={forge === "github" ? t("forge.filterPlaceholderGithub") : t("forge.filterPlaceholderGitlab")}
              className="canto-field w-full py-1.5 pl-8 pr-2 text-xs"
            />
          </div>
        </form>
        <ForgeSortMenu forge={forge} filter={filter} onApply={apply} />
        {trailing}
      </div>
      {hint && (
        <p id="forge-filter-hint" className="px-1 text-[10.5px] text-faint">
          {t("forge.filterHint")}
        </p>
      )}
    </div>
  );
}
