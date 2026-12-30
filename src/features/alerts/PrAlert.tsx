import type { PrBackend } from "../forge/prApi";
import PrMarkdown from "../forge/PrMarkdown";
import type { AlertCardData } from "./alertGroups";
import AlertDescription from "./AlertDescription";
import Avatar from "../agenda/Avatar";
import CardTimeline from "./CardTimeline";
import PrChecks from "./PrChecks";
import { jobsOf } from "./checkGroups";
import type { PrInfo } from "./prInfo";
import { noteOf } from "./prNote";
import { kindOf, prLabel, senderName, senderProfile } from "./alerts";
import { TONE } from "./AlertStrip";
import AuthorFace from "./AuthorFace";
import EnlargeButton from "./EnlargeButton";
import { useAlertDisplay } from "./alertPrefs";
import { usePrAuthor } from "./prAuthor";
import { PullIcon } from "../../components/Icons";
import { api, type AgendaItem } from "../../lib/api";
import { timeAgo } from "../../lib/time";
import { t } from "../../i18n";

type Props = {
  card: AlertCardData;
  back: PrBackend;
  info: PrInfo;
  /** Enlarges it (`PrFull`); absent where there is no room to. */
  onBig?: () => void;
};

/** Who and why. A red CI is the user's own PR and the chips say what failed, so its reason would only repeat them. */
function Who({ event, told }: { event: AgendaItem; told: boolean }) {
  const name = senderName(event);
  const url = senderProfile(event);
  const reason = kindOf(event) === "mention" ? t("alert.mentioned") : told ? t("alert.pr.mine") : prLabel(event.tag);
  return (
    <span data-sender={name ? "" : undefined} className="min-w-0 flex-1 truncate">
      {name && (
        <>
          <span className="mr-1.5 inline-block align-middle"><Avatar name={name} email={event.sender!.login} photo={event.sender!.avatar} /></span>
          <button type="button" data-profile title={`@${event.sender?.login ?? ""}`} onClick={() => void api.openLink(url).catch(() => {})} disabled={!url} className="hover:text-fg hover:underline">
            {name}
          </button>
          {" · "}
        </>
      )}
      <span data-reason>{reason}</span>
      {event.start && `, ${timeAgo(event.start)}`}
    </span>
  );
}

/** A pull request to read: what it is, its description with the room that is left, and the pipeline as chips. */
export default function PrAlert({ card, back, info, onBig }: Props) {
  const { head } = card;
  const tone = TONE[card.tone];
  const jobs = jobsOf(head, info);
  const body = info.meta?.body?.trim() ?? "";
  const note = noteOf(head, info.loading || info.meta !== null);
  const detail = info.detail;
  // Beside a row the face is already on the row; the full card is the notification itself.
  const { style, avatar } = useAlertDisplay();
  const author = usePrAuthor(card, style === "card" && avatar !== "none");
  return (
    <div data-pr-alert className="flex min-h-0 min-w-0 flex-col text-[13px] leading-normal">
      <header className={`flex shrink-0 gap-3 pb-2.5 ${avatar === "right" ? "flex-row-reverse" : ""}`}>
        {author && <span className={avatar === "right" ? "mt-8" : "pt-0.5"}><AuthorFace who={author} size="lg" /></span>}
        <div className="min-w-0 flex-1">
        <div className="flex min-h-6 items-center gap-1.5 pr-7 text-muted">
          <span aria-hidden="true" className={`shrink-0 [&_svg]:size-4 ${tone.text}`}><PullIcon /></span>
          <b title={head.organizer} data-ref className="max-w-[60%] shrink-0 truncate font-semibold text-fg">{card.ref?.short.replace(/([#!])/, " $1")}</b>
          <Who event={head} told={head.tag === "ci" && jobs.some((j) => j.state === "failure")} />
          {onBig && <EnlargeButton onBig={onBig} />}
        </div>
        <h1 className="mt-0.5 line-clamp-3 text-[17px] font-semibold leading-snug [text-wrap:pretty]">{head.title}</h1>
        {detail && (
          <p data-pr-meta className="m-0 mt-1 flex min-w-0 items-center gap-1.5 whitespace-nowrap text-muted">
            <code title={detail.head_branch} className="truncate font-mono text-xs text-fg">{detail.head_branch}</code>
            <span aria-hidden="true">→</span>
            <code title={detail.base_branch} className="max-w-[40%] shrink-0 truncate font-mono text-xs">{detail.base_branch}</code>
            <span className="ml-auto shrink-0 pl-2">{t("alert.pr.files", { n: detail.changed_files })}</span>
          </p>
        )}
        {card.events.length > 1 && <div className="mt-2"><CardTimeline card={card} /></div>}
        </div>
      </header>
      {(body || note || info.loading) && (
        <div data-desc-box tabIndex={0} role="region" aria-label={t("alert.desc.pr")} className="pr-read min-h-20 overflow-y-auto border-y border-edge bg-ink">
          {note && <div data-pr-note className={`mb-3 border-l-[3px] pl-3 ${tone.border}`}><AlertDescription text={note} /></div>}
          {body ? <PrMarkdown back={back} text={body} className="text-[13.5px]" /> : info.loading && <span aria-hidden="true" className="block h-14 rounded-lg bg-edge motion-safe:animate-pulse" />}
        </div>
      )}
      {jobs.length > 0 && <div className="shrink-0 pt-2.5"><PrChecks jobs={jobs} /></div>}
    </div>
  );
}
