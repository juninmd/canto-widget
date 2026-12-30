import type { ReactNode } from "react";
import type { PrDetail, PrJob, PrMeta } from "../../lib/api";
import Avatar from "../agenda/Avatar";
import { LabelChip } from "../forge/PrLabels";
import { foldReactions } from "../forge/PrReactions";
import { groupChecks } from "./checkGroups";
import { duration, LOOK, StateIcon } from "./PrChecks";
import { api } from "../../lib/api";
import { t } from "../../i18n";

const VERDICT = {
  approved: { label: "forge.peek.state.approved", tone: "text-ok" },
  changes: { label: "forge.peek.state.changes", tone: "text-danger" },
  pending: { label: "forge.peek.state.pending", tone: "text-muted" },
} as const;

function Part({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section aria-label={title} className="grid min-w-0 grid-cols-[minmax(0,1fr)] gap-1.5 border-b border-edge py-2.5 last:border-b-0">
      <h2 className="m-0 text-xs font-semibold text-muted first-letter:uppercase">{title}</h2>
      {children}
    </section>
  );
}

function Person({ login, photo, children }: { login: string; photo: string; children?: ReactNode }) {
  return (
    <li className="flex min-w-0 items-center gap-2">
      <Avatar name={login} email={login} photo={photo} />
      <span className="min-w-0 flex-1 truncate">@{login}</span>
      {children}
    </li>
  );
}

/** Every job by its whole name, what failed first; a click opens its log. */
function Checks({ jobs }: { jobs: PrJob[] }) {
  return (
    <ul className="m-0 grid list-none gap-0.5 p-0">
      {groupChecks(jobs, true).map((c, i) => {
        const word = c.label || t(`alert.check.${c.state}`);
        return (
          <li key={i} className="min-w-0">
            <button type="button" disabled={!c.url} title={`${c.name}: ${word}`} onClick={() => void api.openLink(c.url).catch(() => {})} className="-mx-1.5 flex w-[calc(100%+.75rem)] items-center gap-2 rounded-md px-1.5 py-1 text-left enabled:hover:bg-hover">
              <span aria-hidden="true" className={`shrink-0 [&_svg]:size-[13px] ${LOOK[c.state].icon}`}><StateIcon state={c.state} /></span>
              <span className={`min-w-0 flex-1 truncate ${c.state === "failure" ? "font-semibold" : ""}`}>{c.name}</span>
              <span className="sr-only">{word}</span>
              {c.seconds > 0 && <span className="tnum shrink-0 text-xs text-muted">{duration(c.seconds)}</span>}
            </button>
          </li>
        );
      })}
    </ul>
  );
}

type Props = { jobs: PrJob[]; meta: PrMeta | null; detail: PrDetail | null; face: (login: string) => string };

/** Who answers for the pull request, how it is marked and every check, with how long each took. What it does not have is left out. */
export default function PrFullSide({ jobs, meta, detail, face }: Props) {
  const reviewers = detail?.reviewers ?? [];
  const reactions = foldReactions(meta?.reactions ?? [], "");
  return (
    <aside data-pr-side className="relative max-h-[34%] shrink-0 overflow-y-auto border-t border-edge @[860px]:max-h-none @[860px]:w-[320px] @[860px]:border-l @[860px]:border-t-0 @[860px]:px-3">
      {meta && meta.state === "open" && (
        <Part title={t("forge.pr.branch")}>
          <span className={meta.conflict ? "font-semibold text-danger" : "text-ok"}>{t(meta.conflict ? "forge.pr.conflict" : "forge.pr.noConflict")}</span>
        </Part>
      )}
      {detail && (
        <Part title={t("forge.peek.reviewers")}>
          {reviewers.length === 0 ? (
            <span className="text-faint">{t("forge.peek.noReviewers")}</span>
          ) : (
            <ul className="m-0 grid list-none gap-1.5 p-0">
              {reviewers.map((r) => (
                <Person key={r.login} login={r.login} photo={face(r.login)}>
                  <span className={`shrink-0 text-xs ${VERDICT[r.state].tone}`}>{t(VERDICT[r.state].label)}</span>
                </Person>
              ))}
            </ul>
          )}
        </Part>
      )}
      {!!meta?.assignees.length && (
        <Part title={t("forge.pr.assignees")}>
          <ul className="m-0 grid list-none gap-1.5 p-0">{meta.assignees.map((a) => <Person key={a} login={a} photo={face(a)} />)}</ul>
        </Part>
      )}
      {!!meta?.labels.length && (
        <Part title={t("forge.pr.labels")}>
          <div className="flex flex-wrap gap-1.5">{meta.labels.map((l) => <LabelChip key={l.name} label={l} />)}</div>
        </Part>
      )}
      {meta?.milestone && <Part title={t("forge.pr.milestone")}><span className="break-words">{meta.milestone}</span></Part>}
      {reactions.length > 0 && (
        <Part title={t("forge.pr.reactions")}>
          <div className="flex flex-wrap gap-1.5">
            {reactions.map((r) => <span key={r.emoji} className="tnum rounded-full border border-edge bg-ink/40 px-2 text-xs leading-6">{r.emoji} {r.count}</span>)}
          </div>
        </Part>
      )}
      {jobs.length > 0 && <Part title={`${t("forge.pr.checks")} ${jobs.length}`}><Checks jobs={jobs} /></Part>}
    </aside>
  );
}
