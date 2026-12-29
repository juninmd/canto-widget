import type { AgendaItem, PrJob } from "../../lib/api";
import type { PrInfo } from "./prInfo";

export type CheckGroup = PrJob & { times: number };

const RANK: Record<PrJob["state"], number> = { failure: 0, running: 1, success: 2, none: 3 };

/** What the forge says, or the failed jobs that came with the alert while it has not answered. */
export function jobsOf(event: AgendaItem, info: PrInfo): PrJob[] {
  if (info.detail?.jobs.length) return info.detail.jobs;
  if (event.tag !== "ci") return [];
  return (event.attachments ?? []).map((a) => ({ name: a.title, state: "failure", url: a.url, stage: "", seconds: 0, label: "" }));
}

/** Failures first, then what still runs; the same job with the same result is one entry, until the user opens it up. */
export function groupChecks(jobs: PrJob[], split = false): CheckGroup[] {
  const groups = new Map<string, CheckGroup>();
  [...jobs]
    .sort((a, b) => RANK[a.state] - RANK[b.state])
    .forEach((job, i) => {
      const key = split ? String(i) : `${job.state}|${job.label}|${job.name}`;
      const seen = groups.get(key);
      if (seen) seen.times += 1;
      else groups.set(key, { ...job, times: 1 });
    });
  return [...groups.values()];
}

const GENERIC = /^(build|test|lint|clippy|check|validate|diff|dry-run|run)\b/i;

/** "sast / SAST (a + b + c + d)" fits a chip as "SAST"; a job as plain as "test" keeps its workflow's name. */
export function shortCheck(name: string): string {
  const parts = name.split(" / ");
  if (parts.length < 2) return name;
  const job = parts.at(-1)!;
  const short = job.replace(/ \(.{24,}\)$/, "");
  return GENERIC.test(short) ? `${parts.at(-2)} ${short}` : short;
}

/** How many of the wrapped items fit in `rows` lines, from the top of each one. */
export function fitRows(tops: number[], rows: number): number {
  const seen = new Set<number>();
  const cut = tops.findIndex((top) => seen.add(top).size > rows);
  return cut < 0 ? tops.length : cut;
}
