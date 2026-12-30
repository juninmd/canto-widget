import { useMemo, useState } from "react";
import type { PrBackend } from "../forge/prApi";
import PrConversation from "../forge/PrConversation";
import PrFiles from "../forge/PrFiles";
import PrMarkdown from "../forge/PrMarkdown";
import { Pill } from "../forge/ForgePills";
import { usePrLoad } from "../forge/usePrLoad";
import { useRepoAvatars } from "../forge/useRepoAvatars";
import type { AlertCardData } from "./alertGroups";
import AlertDescription from "./AlertDescription";
import AuthorFace from "./AuthorFace";
import CardTimeline from "./CardTimeline";
import EnlargeButton from "./EnlargeButton";
import { TONE } from "./AlertStrip";
import { jobsOf } from "./checkGroups";
import { faceUrl } from "./prAuthor";
import PrCommits from "./PrCommits";
import PrFullSide from "./PrFullSide";
import type { PrInfo } from "./prInfo";
import { noteOf } from "./prNote";
import { PullIcon } from "../../components/Icons";
import SubTabs from "../../components/SubTabs";
import { timeAgo } from "../../lib/time";
import { t, type MessageKey } from "../../i18n";

type Tab = "about" | "talk" | "commits" | "files";
const LABEL: Record<Tab, MessageKey> = { about: "forge.pr.description", talk: "forge.pr.tab.conversation", commits: "alert.pr.commits", files: "forge.pr.tab.files" };
const STATE_TONE = { open: "ok", draft: "neutral", merged: "info", closed: "bad" } as const;

type Props = { card: AlertCardData; back: PrBackend; info: PrInfo; onBig: () => void };

/** The enlarged pull request: its description, conversation, commits and files, with people, labels and checks beside them. */
export default function PrFull({ card, back, info, onBig }: Props) {
  const [tab, setTab] = useState<Tab>("about");
  const { head } = card;
  const { meta, detail } = info;
  const key = card.id;
  const conv = usePrLoad(back.conversation, true, key);
  const commits = usePrLoad(back.commits, true, key);
  const files = usePrLoad(back.files, true, key);

  const author = meta?.author || head.author?.login || "";
  const people = useMemo(() => {
    const named = [author, ...(detail?.reviewers ?? []).map((r) => r.login), ...(meta?.assignees ?? []), ...(commits.data ?? []).map((c) => c.author)];
    // A commit without an account carries a written name, which is no login.
    return new Map([...new Set(named)].filter((n) => /^[\w-]+$/.test(n)).map((n) => [n, faceUrl(back.forge, n)] as const));
  }, [author, detail, meta, commits.data, back.forge]);
  const own = meta?.author_avatar || head.author?.avatar || people.get(author) || "";
  const photo = useRepoAvatars(back.forge, [own, ...people.values()].filter(Boolean));
  const face = (login: string) => photo(login === author ? own : (people.get(login) ?? "")) ?? "";

  const jobs = jobsOf(head, info);
  const note = noteOf(head, info.loading || meta !== null);
  const body = meta?.body?.trim() || detail?.body || "";
  const state = !meta ? null : meta.state === "open" && meta.draft ? "draft" : meta.state;
  const adds = files.data?.reduce((n, f) => n + f.additions, 0) ?? 0;
  const dels = files.data?.reduce((n, f) => n + f.deletions, 0) ?? 0;
  const count: Record<Tab, number | undefined> = { about: undefined, talk: conv.data?.length, commits: commits.data?.length, files: detail?.changed_files ?? files.data?.length };

  return (
    <div data-pr-full className="@container flex min-h-0 min-w-0 flex-1 flex-col text-[13px] leading-normal">
      <header className="shrink-0 pb-2.5">
        <div className="flex min-h-7 items-center gap-2 pr-7 text-muted">
          <span aria-hidden="true" className={`shrink-0 [&_svg]:size-4 ${TONE[card.tone].text}`}><PullIcon /></span>
          <b data-ref title={head.organizer} className="min-w-0 truncate font-semibold text-fg">{head.organizer || card.ref?.short}</b>
          {state && <Pill tone={STATE_TONE[state]}>{t(`forge.pr.state.${state}` as MessageKey)}</Pill>}
          <span className="flex-1" />
          <EnlargeButton big onBig={onBig} />
        </div>
        <h1 className="mt-0.5 line-clamp-3 text-[20px] font-semibold leading-snug [text-wrap:pretty]">{meta?.title || head.title}</h1>
        <div className="mt-1.5 flex min-w-0 flex-wrap items-center gap-x-3 gap-y-1 text-muted">
          {author && (
            <span className="inline-flex items-center gap-1.5">
              <AuthorFace who={{ name: author, login: author, photo: face(author) }} size="sm" />
              <b className="font-semibold text-fg">@{author}</b>
              {meta && t("forge.pr.opened", { when: timeAgo(meta.created_at) })}
            </span>
          )}
          {detail && (
            <span className="inline-flex min-w-0 max-w-full items-center gap-1.5">
              <code title={detail.head_branch} className="truncate font-mono text-xs text-fg">{detail.head_branch}</code>
              <span aria-hidden="true">→</span>
              <code title={detail.base_branch} className="truncate font-mono text-xs">{detail.base_branch}</code>
            </span>
          )}
          {files.data && (
            <span data-lines className="tnum font-mono text-xs">
              <span className="text-ok">+{adds}</span> <span className="text-danger">−{dels}</span>
            </span>
          )}
        </div>
      </header>
      <div className="flex min-h-0 flex-1 flex-col border-y border-edge @[860px]:-mx-3 @[860px]:flex-row">
        <div className="flex min-h-0 min-w-0 flex-1 flex-col">
          <div className="shrink-0 pt-1.5 @[860px]:px-3">
            <SubTabs<Tab> label={t("forge.pr.tabs")} value={tab} onChange={setTab} tabs={(Object.keys(LABEL) as Tab[]).map((k) => ({ key: k, label: count[k] === undefined ? t(LABEL[k]) : `${t(LABEL[k])} ${count[k]}` }))} />
          </div>
          <div data-pr-body tabIndex={0} role="region" aria-label={t(LABEL[tab])} className="relative min-h-0 flex-1 overflow-y-auto py-3 @[860px]:px-3">
            {tab === "about" && (
              <div className="grid min-w-0 grid-cols-[minmax(0,1fr)] gap-3">
                {card.events.length > 1 && <CardTimeline card={card} />}
                {note && <div data-pr-note className={`border-l-[3px] pl-3 ${TONE[card.tone].border}`}><AlertDescription text={note} /></div>}
                {body ? (
                  <PrMarkdown back={back} text={body} className="max-w-[920px] text-[14.5px] [&_img]:max-h-[620px]" />
                ) : info.loading ? (
                  <span aria-hidden="true" className="block h-24 rounded-lg bg-edge motion-safe:animate-pulse" />
                ) : (
                  <p className="m-0 text-faint">{t("forge.peek.noBody")}</p>
                )}
              </div>
            )}
            {tab === "talk" && <PrConversation back={back} conv={conv} />}
            {tab === "commits" && <PrCommits commits={commits} face={face} />}
            {tab === "files" && <PrFiles back={back} files={files} conv={conv.data} base={detail?.base_branch ?? ""} head={detail?.head_branch ?? ""} onThreads={() => setTab("talk")} />}
          </div>
        </div>
        <PrFullSide jobs={jobs} meta={meta} detail={detail} face={face} />
      </div>
    </div>
  );
}
