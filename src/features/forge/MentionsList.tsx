import { useState } from "react";
import type { Forge } from "./forge";
import { ALL_MENTIONS, countMuted, countUnread, filterMentions, type MentionView } from "./mentions";
import type { MentionsState } from "./useMentions";
import { conclude, isConcluded, loadConcluded, reopen, type Concluded } from "./mentionsConcluded";
import { clockLabel } from "../../lib/clockLabel";
import { t } from "../../i18n";
import ErrorBanner from "../../components/ErrorBanner";
import SearchField from "../../components/SearchField";
import Skeleton from "../../components/Skeleton";
import EmptyState from "../../components/EmptyState";
import { IssueIcon } from "../../components/Icons";
import { Chip } from "./ForgeBits";
import MentionsRow from "./MentionsRow";

/** Who mentioned the user, in which thread and what they wrote; a click opens the thread in the browser. */
export default function MentionsList({ forge, mentions }: { forge: Forge; mentions: MentionsState }) {
  const { rows, reply, loading, error, load } = mentions;
  const [view, setView] = useState<MentionView>(ALL_MENTIONS);
  const gitlab = forge === "gitlab";
  const [concluded, setConcluded] = useState<Concluded>(loadConcluded);
  const [wantConcluded, setShowConcluded] = useState(false);
  const mine = rows ? rows.filter((r) => isConcluded(concluded, r)) : [];
  // With nothing left to reopen the view falls back to the live list instead of staying empty.
  const showConcluded = wantConcluded && mine.length > 0;
  // Concluded mentions leave the list until the thread has new activity; their own view lists them to reopen.
  const shown = rows ? filterMentions(rows, view).filter((r) => isConcluded(concluded, r) === showConcluded) : [];
  const unread = rows ? countUnread(rows) : 0;
  const muted = rows ? countMuted(rows) : 0;

  const emptyTitle = rows && rows.length > 0 ? t("forge.mentions.emptyFiltered") : t(gitlab ? "forge.mentions.emptyGitlab" : "forge.mentions.empty");

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-2">
      <p className="m-0 text-xs text-faint">{t(gitlab ? "forge.mentions.noteGitlab" : "forge.mentions.note")}</p>
      <SearchField
        value={view.text}
        onChange={(text) => setView({ ...view, text })}
        label={t("forge.mentions.filter")}
        placeholder={t("forge.mentions.filterPlaceholder")}
        shortcut={false}
      />
      <div className="flex flex-wrap items-center gap-1.5">
        <Chip on={view.unreadOnly} onClick={() => setView({ ...view, unreadOnly: !view.unreadOnly })}>
          {t("forge.mentions.unreadOnly")}
        </Chip>
        {muted > 0 && (
          <Chip on={view.showMuted} onClick={() => setView({ ...view, showMuted: !view.showMuted })}>
            {t("forge.mentions.showMuted", { n: muted })}
          </Chip>
        )}
        {mine.length > 0 && (
          <Chip on={showConcluded} onClick={() => setShowConcluded(!showConcluded)}>
            {t("forge.mentions.showConcluded", { n: mine.length })}
          </Chip>
        )}
        {gitlab && (
          <Chip on={mentions.includeDone} onClick={() => mentions.toggleDone(!mentions.includeDone)}>
            {t("forge.mentions.includeDone")}
          </Chip>
        )}
        {unread > 0 && (
          <button
            type="button"
            onClick={() => void mentions.markRead(rows!.filter((r) => r.unread && !r.muted).map((r) => r.id), true)}
            className="canto-hit ml-auto rounded-md px-1.5 text-xs text-muted hover:bg-hover hover:text-fg active:bg-active"
          >
            {t("forge.mentions.markAll")}
          </button>
        )}
      </div>
      {reply?.limited_until && (
        <p role="status" className="m-0 text-xs text-muted">
          {t("forge.rateLimited", { time: clockLabel(reply.limited_until) })}
        </p>
      )}
      {error && <ErrorBanner message={error} onRetry={() => void load(true)} busy={loading} />}
      <div className="flex-1 overflow-y-auto pr-1">
        {!rows && loading && <Skeleton label={t("forge.mentions.loading")} rows={4} />}
        {rows && shown.length === 0 && (
          <ul className="m-0 list-none p-0">
            <EmptyState icon={<IssueIcon />} title={emptyTitle} />
          </ul>
        )}
        {shown.length > 0 && (
          <ul className="m-0 list-none border-t border-edge/60 p-0" aria-label={t("forge.sub.mentions")}>
            {shown.map((r) => (
              <MentionsRow key={r.id} row={r} mentions={mentions} concluded={showConcluded} onConclude={() => setConcluded(conclude(concluded, r))} onReopen={() => setConcluded(reopen(concluded, r.id))} />
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
