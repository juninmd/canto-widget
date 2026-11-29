import type { ChecksStatus, ForgeLists, ForgeSection, PrChecks, PrJob, PrRef } from "../../lib/api";

/** One verdict for a PR's jobs: any failure wins, then anything still running, then success; no jobs is "none". */
export function jobsState(jobs: PrJob[]): ChecksStatus {
  return jobs.some((j) => j.state === "failure") ? "failure" : jobs.some((j) => j.state === "running") ? "running" : jobs.length ? "success" : "none";
}

/** Same bound as `MAX_PRS` in `github_checks.rs`: each uncached PR costs four GitHub calls. */
export const MAX_CHECKED = 20;
const ORDER: ForgeSection[] = ["review_requested", "others_prs", "assigned", "my_prs"];

export type CiMap = Record<string, ChecksStatus>;
/** GitHub's search has no merge state: the CI batch brings it, keyed like `CiMap`. */
export type ConflictMap = Record<string, boolean>;

export const checkKey = (repo: string, number: number) => `${repo}#${number}`;

/** PRs on screen in section order, unknown ones first so "mostrar mais" gets its badges; known ones refresh after. */
export function prsToCheck(lists: ForgeLists, known: CiMap, limit = MAX_CHECKED): PrRef[] {
  const seen = new Set<string>();
  const prs: PrRef[] = [];
  for (const section of ORDER) {
    for (const it of lists[section].items) {
      const key = checkKey(it.repo, it.number);
      if (!it.is_pr || !it.url.startsWith("https://github.com/") || seen.has(key)) continue;
      seen.add(key);
      prs.push({ repo: it.repo, number: it.number });
    }
  }
  const fresh = prs.filter((p) => !(checkKey(p.repo, p.number) in known));
  const old = prs.filter((p) => checkKey(p.repo, p.number) in known);
  return [...fresh, ...old].slice(0, limit);
}

/** A PR the batch left out keeps its last badge rather than blinking back to "ver CI". */
export function applyChecks(prev: CiMap, results: PrChecks[]): CiMap {
  if (results.length === 0) return prev;
  const next = { ...prev };
  for (const r of results) next[checkKey(r.repo, r.number)] = r.status;
  return next;
}

/** Same rule as `applyChecks`: a PR the batch left out keeps what was last known. */
export function applyConflicts(prev: ConflictMap, results: PrChecks[]): ConflictMap {
  if (results.length === 0) return prev;
  const next = { ...prev };
  for (const r of results) next[checkKey(r.repo, r.number)] = r.conflict === true;
  return next;
}

/** What the CI batch also says about a PR: how big the diff is and where its reviews stand. */
export type ReviewInfo = { additions: number; deletions: number; approvals: number; changes: boolean };
export type ReviewMap = Record<string, ReviewInfo>;

/** Same rule as `applyChecks`: a PR the batch left out keeps what was last known; older Rust builds send none of it. */
export function applyReviews(prev: ReviewMap, results: PrChecks[]): ReviewMap {
  const got = results.filter((r) => typeof r.additions === "number");
  if (got.length === 0) return prev;
  const next = { ...prev };
  for (const r of got) {
    next[checkKey(r.repo, r.number)] = { additions: r.additions ?? 0, deletions: r.deletions ?? 0, approvals: r.approvals ?? 0, changes: r.changes_requested === true };
  }
  return next;
}
