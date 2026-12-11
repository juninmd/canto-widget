import type { CSSProperties } from "react";
import type { GmailAction, GmailMail } from "../../lib/api";
import { initials, shortWhen } from "./google";
import { avatarTone } from "../agenda/agenda";
import { t } from "../../i18n";
import { ArchiveIcon, ChecklistIcon, ExternalIcon, MailIcon, TrashIcon } from "../../components/Icons";

export const MINI = "canto-hit rounded-md px-2 py-0.5 text-[11px] aria-disabled:opacity-60";
/** How a row leaves, so the motion says where the mail went. */
const EXIT: Partial<Record<GmailAction, string>> = { archive: "canto-archive", trash: "canto-trash" };

type Props = {
  mail: GmailMail;
  index: number;
  now: Date;
  selected: boolean;
  /** A request for this mail is on its way: the actions wait for it. */
  busy: boolean;
  leaving: GmailAction | null;
  onSelect: () => void;
  onAct: (action: GmailAction) => void;
  onTask: () => void;
  onOpen: () => void;
  /** No snippet, and the actions open only for the row under the pointer or the keyboard (or a selected one). */
  compact?: boolean;
};

/** One mail: tap the avatar to select it, the star toggles in place, and the actions float in on hover or focus. */
export default function GmailRow({ mail, index, now, selected, busy, leaving, onSelect, onAct, onTask, onOpen, compact = false }: Props) {
  const exit = leaving ? (EXIT[leaving] ?? "canto-swipe") : "";
  const label = mail.subject || mail.from;
  // aria-disabled rather than disabled: a disabled button drops the keyboard focus, and with it the list's shortcuts.
  const fire = (action: GmailAction) => {
    if (!busy) onAct(action);
  };
  const tool = (extra = "") => `canto-hit grid size-6 place-items-center rounded-md text-muted hover:bg-hover hover:text-fg aria-disabled:opacity-60 ${extra}`;
  return (
    <li
      data-gmail-mail={mail.id}
      data-flip={mail.id}
      data-selected={selected || undefined}
      aria-busy={busy || undefined}
      className={`group wx-rise relative grid ${exit ? `${exit} pointer-events-none` : ""} grid-cols-[2.25rem_1fr] gap-x-3 px-3 py-2.5 transition-colors hover:bg-hover ${
        selected ? "bg-accent/10" : ""
      } ${mail.unread ? "before:absolute before:inset-y-2 before:left-0 before:w-[3px] before:rounded-r-full before:bg-accent before:shadow-[0_0_8px_var(--color-accent)]" : ""}`}
      style={{ "--i": Math.min(index + 1, 12) } as CSSProperties}
    >
      <button
        type="button"
        aria-pressed={selected}
        aria-label={t("gmail.select", { subject: label })}
        aria-keyshortcuts="J K X S U E # O"
        data-gmail-focus
        onClick={onSelect}
        className={`canto-hit row-span-3 grid size-9 place-items-center self-start rounded-full text-[11px] font-bold text-fg shadow-[0_0_0_2px_var(--color-panel),0_0_0_3px_var(--color-edge)] transition-transform ${selected ? "bg-accent text-ink" : avatarTone(mail.from)}`}
      >
        {selected ? <span key="on" className="canto-pop">✓</span> : initials(mail.from)}
      </button>
      <span className="flex min-w-0 items-center gap-1.5">
        {mail.unread && <span role="img" aria-label={t("gmail.unreadDot")} className="sr-only" />}
        <span title={mail.from} className={`min-w-0 flex-1 truncate text-[13px] ${mail.unread ? "font-semibold text-fg" : "text-muted"}`}>{mail.from}</span>
        <span className={`shrink-0 text-[10.5px] tabular-nums ${mail.unread ? "font-semibold text-accent-text" : "text-faint"}`}>{shortWhen(new Date(mail.date), now)}</span>
        <button
          type="button"
          aria-pressed={mail.starred}
          aria-label={t(mail.starred ? "gmail.unstar" : "gmail.star", { subject: label })}
          onClick={() => fire(mail.starred ? "unstar" : "star")}
          aria-disabled={busy || undefined}
          className={`canto-hit grid size-5 shrink-0 place-items-center rounded text-sm leading-none ${mail.starred ? "text-warn" : "text-faint hover:text-warn"}`}
        >
          <span key={String(mail.starred)} aria-hidden="true" className={mail.starred ? "canto-star inline-block" : "inline-block"}>
            {mail.starred ? "★" : "☆"}
          </span>
        </button>
      </span>
      <span title={mail.subject || undefined} className={`truncate text-xs ${mail.unread ? "font-medium text-fg" : "text-muted"}`}>{mail.subject}</span>
      {!compact && <span className="truncate text-[11px] text-faint">{mail.snippet}</span>}
      {/* Actions float over the time like Gmail's own hover bar; on touch screens (no hover) they sit under the text. */}
      <span
        role="group"
        aria-label={label}
        className={`flex items-center gap-0.5 rounded-lg border border-edge bg-panel p-0.5 shadow-raised transition-opacity duration-150 [@media(hover:hover)]:absolute [@media(hover:hover)]:right-2 [@media(hover:hover)]:top-1.5 [@media(hover:hover)]:bg-panel/95 [@media(hover:hover)]:backdrop-blur [@media(hover:none)]:col-start-2 [@media(hover:none)]:mt-1.5 [@media(hover:none)]:w-fit ${
          selected ? "" : "[@media(hover:hover)]:opacity-0 group-focus-within:opacity-100 group-hover:opacity-100"
        }`}
      >
        {mail.link && (
          <button type="button" title={t("gmail.open")} className={tool("text-accent-text")} onClick={onOpen}>
            <ExternalIcon />
            <span className="sr-only">{t("gmail.open")}</span>
          </button>
        )}
        <button type="button" title={t(mail.unread ? "gmail.markRead" : "gmail.markUnread")} className={tool()} onClick={() => fire(mail.unread ? "read" : "unread")} aria-disabled={busy || undefined}>
          <MailIcon open={mail.unread} />
          <span className="sr-only">{t(mail.unread ? "gmail.markRead" : "gmail.markUnread")}</span>
        </button>
        <button type="button" title={t("gmail.archive")} className={tool()} onClick={() => fire("archive")} aria-disabled={busy || undefined}>
          <ArchiveIcon />
          <span className="sr-only">{t("gmail.archive")}</span>
        </button>
        <button type="button" title={t("gmail.trash")} className={tool("hover:!bg-danger/20 hover:!text-danger")} onClick={() => fire("trash")} aria-disabled={busy || undefined}>
          <TrashIcon />
          <span className="sr-only">{t("gmail.trash")}</span>
        </button>
        <button type="button" title={t("gmail.toTask")} className={tool()} onClick={onTask}>
          <ChecklistIcon />
          <span className="sr-only">{t("gmail.toTask")}</span>
        </button>
      </span>
    </li>
  );
}
