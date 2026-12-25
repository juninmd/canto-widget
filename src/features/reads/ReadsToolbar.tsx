import { t } from "../../i18n";

const LINK = "canto-hit min-h-[24px] shrink-0 rounded-md px-1.5 hover:bg-hover hover:text-fg active:bg-active";

type Props = {
  unread: number;
  total: number;
  loading: boolean;
  onRefresh: () => void;
  onMarkAll: () => void;
};

/** The unread count, mark-all and refresh controls in one line above the reading list. */
export default function ReadsToolbar({ unread, total, loading, onRefresh, onMarkAll }: Props) {
  return (
    <div className="flex items-center justify-between gap-2 text-[11px]">
      <span className="min-w-0 truncate font-medium text-muted">{t("reads.header", { unread, total })}</span>
      <div className="flex shrink-0 items-center gap-1">
        {total > 0 && (
          <button
            type="button"
            onClick={onMarkAll}
            disabled={unread === 0}
            className={`${LINK} text-faint disabled:opacity-40`}
          >
            {t("reads.markAllRead")}
          </button>
        )}
        <button
          type="button"
          onClick={onRefresh}
          disabled={loading}
          aria-busy={loading}
          title={t("reads.refreshTitle")}
          className={`${LINK} text-faint`}
        >
          {loading ? t("common.refreshing") : t("reads.refresh")}
        </button>
      </div>
    </div>
  );
}
