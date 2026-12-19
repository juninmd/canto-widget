import type { GmailView } from "../../lib/api";
import { t } from "../../i18n";
import { MINI } from "./GmailRow";
import SegmentedControl from "../../components/SegmentedControl";

const VIEWS: GmailView[] = ["inbox", "important", "unread", "starred"];
const INBOX = "https://mail.google.com/mail/u/0/#inbox";

type Props = {
  unread: number;
  view: GmailView;
  importantCount: number;
  loading: boolean;
  onView: (view: GmailView) => void;
  onCompose: () => void;
  onOpenInbox: () => void;
  onRefresh: () => void;
};

/** Unread counter, compose/inbox shortcuts and the inbox/important/unread/starred switch. */
export default function GmailHeader({ unread, view, importantCount, loading, onView, onCompose, onOpenInbox, onRefresh }: Props) {
  return (
    <>
      <section className="canto-rise flex items-end justify-between gap-2 px-0.5 pb-1 pt-0.5">
        <p className="flex min-w-0 items-baseline gap-1.5 truncate text-xs text-muted">
          <span key={unread} data-gmail-unread className="canto-roll text-[2.125rem] font-semibold leading-none tracking-tighter tabular-nums text-fg">{unread}</span>
          {t("gmail.unread")}
        </p>
        <span className="flex shrink-0 items-center gap-1.5">
          {view === "important" && (
            <span key={importantCount} className="canto-pop rounded-full bg-warn/15 px-2 py-0.5 text-1xs font-semibold text-warn">
              {t("gmail.important", { n: importantCount })}
            </span>
          )}
          <button type="button" onClick={onCompose} className="canto-hit rounded-md bg-accent px-3 py-1 text-1xs font-semibold text-ink hover:opacity-90">
            ✎ {t("gmail.compose")}
          </button>
          <button type="button" onClick={onOpenInbox} aria-label={t("gmail.openInbox")} className={`${MINI} bg-edge/60 hover:bg-hover`}>
            ↗
          </button>
          <button
            type="button"
            onClick={onRefresh}
            disabled={loading}
            aria-label={t("google.refresh")}
            className="canto-hit flex size-6 items-center justify-center rounded-full text-muted hover:bg-hover hover:text-fg disabled:opacity-60"
          >
            <span aria-hidden="true" className={`inline-block text-sm leading-none ${loading ? "canto-spin" : ""}`}>↻</span>
          </button>
        </span>
      </section>
      <SegmentedControl
        label={t("gmail.view.label")}
        value={view}
        onChange={onView}
        className="w-full"
        options={VIEWS.map((id) => ({
          value: id,
          content: t(`gmail.view.${id}`),
          ariaLabel: t(`gmail.view.${id}`),
          className: "flex-1 whitespace-nowrap py-1.5",
        }))}
      />
    </>
  );
}

export { INBOX };
