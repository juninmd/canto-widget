import { useEffect, useRef, useState } from "react";
import { api, type MentionRow } from "../../lib/api";
import type { MentionsState } from "./useMentions";
import { timeAgo } from "../../lib/time";
import { t } from "../../i18n";
import Avatar from "../agenda/Avatar";
import { IssueIcon, PullIcon } from "../../components/Icons";
import { ExternalGlyph, InfoGlyph } from "./ForgeIcons";

const LINK = "canto-hit rounded-md px-1.5 text-xs text-muted hover:bg-hover hover:text-fg active:bg-active";
const LONG = 160;

/** One mention with its sender, preview and the actions that only touch this row or Rust. */
export default function MentionsRow({ row, mentions, concluded, onConclude, onReopen }: { row: MentionRow; mentions: MentionsState; concluded: boolean; onConclude: () => void; onReopen: () => void }) {
  const [open, setOpen] = useState(false);
  const [why, setWhy] = useState(false);
  const tip = useRef<HTMLDivElement>(null);
  // The list scrolls: bring the explanation into view when it opens under the fold.
  useEffect(() => {
    if (why) tip.current?.scrollIntoView?.({ block: "nearest" });
  }, [why]);
  const who = row.sender && (row.sender.name || row.sender.login);
  const long = row.preview.length > LONG || row.preview.includes("\n");
  const login = row.sender?.login ?? "";
  const tone = row.muted ? "opacity-60" : "";

  function openThread() {
    void api.openLink(row.url);
    if (row.unread) void mentions.markRead([row.id], true);
  }

  return (
    <li className={`relative border-b border-edge/60 transition-colors hover:bg-hover ${row.unread ? "before:absolute before:inset-y-0 before:left-0 before:w-0.5 before:bg-accent" : ""} ${tone}`}>
      <button
        type="button"
        onClick={openThread}
        title={row.url}
        aria-label={t("forge.mentions.open", { title: row.title })}
        className="flex w-full flex-col gap-1.5 p-2.5 text-left"
      >
        <span className="flex min-w-0 items-center gap-2" data-sender={row.sender ? "" : undefined}>
          {row.unread && <span role="img" aria-label={t("forge.mentions.unread")} className="size-2 shrink-0 rounded-full bg-accent-text" />}
          {row.sender && <Avatar name={who ?? ""} email={login} photo={row.sender.avatar} size="md" />}
          <span className="min-w-0 flex-1 leading-tight">
            {row.sender ? (
              <>
                <span className="block truncate text-xs font-semibold text-fg">{who}</span>
                {row.sender.name && <span className="block truncate text-xs text-muted">@{login}</span>}
              </>
            ) : (
              <span className="block text-xs text-faint">{t("forge.mentions.noPreview")}</span>
            )}
          </span>
          {row.done && <span className="shrink-0 self-start rounded-sm border border-edge px-1 text-xs text-muted">{t("forge.mentions.doneTag")}</span>}
          {row.muted && <span className="shrink-0 self-start rounded-sm border border-edge px-1 text-xs text-muted">{t("forge.mentions.mutedTag")}</span>}
          <span className="shrink-0 self-start text-xs text-faint">{row.at && timeAgo(row.at)}</span>
          <span aria-hidden="true" title={t("forge.openExternal")} className="shrink-0 self-start text-faint">
            <ExternalGlyph />
          </span>
        </span>
        {row.preview && (
          <span className={`${open ? "" : "line-clamp-3"} whitespace-pre-line break-words border-l-2 border-line pl-2 text-xs text-muted`} data-preview>
            {row.preview}
          </span>
        )}
        <span className="flex min-w-0 items-center gap-1.5 text-xs text-muted">
          <span className="shrink-0 text-accent-text" role="img" aria-label={row.is_pr ? t("forge.item.pr") : t("forge.item.issue")}>
            {row.is_pr ? <PullIcon /> : <IssueIcon />}
          </span>
          <span className="truncate text-fg">{row.title}</span>
          <span className="ml-auto shrink-0 truncate text-faint">{row.reference}</span>
        </span>
      </button>
      <div className="flex flex-wrap items-center gap-x-1 px-1.5 pb-1">
        {!row.sender && (
          <span onKeyDown={(e) => e.key === "Escape" && setWhy(false)}>
            <button type="button" aria-expanded={why} aria-describedby={why ? `why-${row.id}` : undefined} aria-label={t("forge.mentions.whyLabel")} onClick={() => setWhy(!why)} className={`${LINK} inline-flex items-center gap-1 text-accent-text`}>
              <InfoGlyph /> {t("forge.mentions.why")}
            </button>
          </span>
        )}
        {long && (
          <button type="button" aria-expanded={open} onClick={() => setOpen(!open)} className={LINK}>
            {t(open ? "forge.mentions.less" : "forge.mentions.more")}
          </button>
        )}
        {concluded ? (
          <button type="button" onClick={onReopen} className={LINK}>
            {t("forge.mentions.reopen")}
          </button>
        ) : (
          <button
            type="button"
            title={t("forge.mentions.concludeHint")}
            onClick={() => {
              if (row.unread) void mentions.markRead([row.id], true);
              onConclude();
            }}
            className={LINK}
          >
            {t("forge.mentions.conclude")}
          </button>
        )}
        {!row.done && (
          <button type="button" onClick={() => void mentions.markRead([row.id], row.unread)} className={LINK}>
            {t(row.unread ? "forge.mentions.markRead" : "forge.mentions.markUnread")}
          </button>
        )}
        {row.muted ? (
          <button
            type="button"
            onClick={() => {
              void mentions.muteThread(row, false);
              if (login) void mentions.muteAuthor(login, false);
            }}
            className={LINK}
          >
            {t("forge.mentions.unmute")}
          </button>
        ) : (
          <>
            <button type="button" onClick={() => void mentions.muteThread(row, true)} className={LINK}>
              {t("forge.mentions.muteThread")}
            </button>
            {login && (
              <button type="button" onClick={() => void mentions.muteAuthor(login, true)} className={LINK}>
                {t("forge.mentions.muteAuthor", { login })}
              </button>
            )}
          </>
        )}
      </div>
      {why && (
        <div ref={tip} id={`why-${row.id}`} role="tooltip" className="mx-1.5 mb-1.5 space-y-1 rounded-lg border border-line bg-hover p-2 text-xs">
          <p className="m-0 font-semibold text-fg">{t("forge.mentions.whyLabel")}</p>
          <p className="m-0 text-muted">{t("forge.mentions.whyBody")}</p>
          <p className="m-0 text-faint">{t("forge.mentions.whyHint")}</p>
        </div>
      )}
    </li>
  );
}
