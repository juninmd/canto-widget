import SearchField from "../../components/SearchField";
import { t } from "../../i18n";

/** The search box of Settings, with how many sections it found; `status` is empty when nothing was typed. */
export default function SettingsSearch({ query, onQuery, status }: { query: string; onQuery: (q: string) => void; status: string }) {
  return (
    <SearchField
      value={query}
      onChange={onQuery}
      label={t("settings.search.label")}
      placeholder={t("settings.search.label")}
      compact
      footer={
        <p role="status" className={status ? "mt-1.5 text-xs text-faint" : "text-xs text-faint"}>
          {status}
        </p>
      }
    />
  );
}
