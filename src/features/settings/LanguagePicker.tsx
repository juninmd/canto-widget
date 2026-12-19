import { useState } from "react";
import { t } from "../../i18n";
import { SearchIcon } from "../../components/Icons";
import { SettingsSection } from "./SettingsSection";
import { LANGUAGE_CHOICES, loadChoice, saveChoice, type LanguageChoice } from "../../i18n/language";
import { NATIVE_NAMES } from "../../i18n/languages";

const normalize = (text: string) => text.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase();

const displayName = (code: LanguageChoice) =>
  code === "auto" ? t("settings.language.auto") : code === "pt-BR" ? "Português (Brasil)" : NATIVE_NAMES[code];

/** Module-level labels are resolved at startup, so a new language takes effect by reloading the UI. */
export default function LanguagePicker({ reload = () => location.reload() }: { reload?: () => void }) {
  const [choice, setChoice] = useState<LanguageChoice>(loadChoice);
  const [search, setSearch] = useState("");
  const needle = normalize(search.trim());
  const visible = LANGUAGE_CHOICES.filter(
    (code) => !needle || normalize(`${displayName(code)} ${code === "auto" ? "auto" : `${NATIVE_NAMES[code]} ${code}`}`).includes(needle),
  );

  return (
    <SettingsSection id="language-title" title={t("settings.language.title")}>
      <div className="relative">
        <span aria-hidden className="pointer-events-none absolute left-2.5 top-[7px] text-faint">
          <SearchIcon />
        </span>
        <input
          type="search"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          onKeyDown={(event) => event.key === "Escape" && search && (event.stopPropagation(), setSearch(""))}
          aria-label={t("settings.language.search")}
          placeholder={t("settings.language.search")}
          className="canto-field w-full !rounded-lg py-1.5 pl-8 pr-7 text-xs"
        />
        {search && (
          <button
            type="button"
            onClick={() => setSearch("")}
            aria-label={t("common.cancel")}
            className="canto-hit absolute right-1 top-0.5 grid size-6 place-items-center rounded-md text-[11px] text-faint hover:bg-hover hover:text-fg"
          >
            ✕
          </button>
        )}
      </div>
      <div
        className="flex max-h-44 flex-wrap gap-1.5 overflow-y-auto rounded-xl border border-edge bg-ink/40 p-2"
        role="radiogroup"
        aria-labelledby="language-title"
      >
        {visible.length === 0 ? (
          <p role="status" className="px-1 py-0.5 text-xs text-faint">
            {t("settings.search.empty", { query: search.trim() })}
          </p>
        ) : (
          visible.map((c) => {
            const active = choice === c;
            return (
              <button
                key={c}
                type="button"
                role="radio"
                lang={c === "auto" ? undefined : c}
                aria-checked={active}
                onClick={() => {
                  if (c === choice) return;
                  setChoice(c);
                  saveChoice(c);
                  reload();
                }}
                className={`canto-hit min-h-7 rounded-lg border px-2.5 text-xs transition-colors ${
                  active
                    ? "border-accent bg-accent/12 font-medium text-fg"
                    : "border-edge bg-panel/60 text-muted hover:border-line hover:bg-hover hover:text-fg"
                }`}
              >
                {displayName(c)}
              </button>
            );
          })
        )}
      </div>
      <p className="text-[11px] leading-snug text-faint">{t("settings.language.translationNote")}</p>
    </SettingsSection>
  );
}
