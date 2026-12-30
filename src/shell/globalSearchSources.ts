import {
  api,
  type AgendaItem,
  type ClipItem,
  type Contact,
  type DriveFile,
  type GmailMail,
  type Note,
  type ReadArticle,
  type Routine,
  type Task,
  type TranscriptMeta,
} from "../lib/api";
import { fold, foldIncludes } from "../lib/fold";
import type { RepoHit } from "./globalSearchRepos";

export const SOURCE_CAP = 5;

export type SearchResults = {
  tasks: Task[];
  otherTasks: Task[];
  notes: Note[];
  notesTotal: number;
  clips: ClipItem[];
  transcripts: TranscriptMeta[];
  repos: RepoHit[];
  routines: Routine[];
  alerts: AgendaItem[];
  reads: ReadArticle[];
  mails: GmailMail[];
  files: DriveFile[];
  contacts: Contact[];
};

export const EMPTY_RESULTS: SearchResults = {
  tasks: [],
  otherTasks: [],
  notes: [],
  notesTotal: 0,
  clips: [],
  transcripts: [],
  repos: [],
  routines: [],
  alerts: [],
  reads: [],
  mails: [],
  files: [],
  contacts: [],
};

export type ExtraResults = Pick<SearchResults, "routines" | "alerts" | "reads" | "mails" | "files" | "contacts">;

/** Each connected source answers on its own: offline or signed out is an empty group, never an error popup. */
function soft<T>(promise: Promise<T>, apply: (value: T) => Partial<ExtraResults>): Promise<Partial<ExtraResults>> {
  return promise.then(apply).catch(() => ({}));
}

const has = (haystack: string | undefined, needle: string) => !!haystack && foldIncludes(haystack, needle);

/** Bounded local-source search: routines, alerts, readings, Gmail, Drive and contacts, five rows each. */
export async function searchExtras(q: string, today: string): Promise<ExtraResults> {
  const low = fold(q);
  const parts = await Promise.all([
    soft(api.routinesList(today), (list) => ({
      routines: (Array.isArray(list) ? list : [])
        .filter((r) => has(r.title, low) || (r.steps ?? []).some((s) => has(s.title, low)))
        .slice(0, SOURCE_CAP),
    })),
    soft(api.alertPayload(), (list) => ({
      alerts: (Array.isArray(list) ? list : []).filter((a) => has(a.title, low)).slice(0, SOURCE_CAP),
    })),
    soft(api.readsGet(false), (view) => ({
      reads: (view?.items ?? [])
        .filter((a) => has(a.title, low) || has(a.source, low) || has(a.summary, low))
        .slice(0, SOURCE_CAP),
    })),
    soft(api.gmailSummary("inbox", q), (summary) => ({
      mails: (summary?.important ?? [])
        .filter((m) => has(m.subject, low) || has(m.from, low) || has(m.snippet, low))
        .slice(0, SOURCE_CAP),
    })),
    soft(api.gdriveList("all", "", q), (page) => ({
      files: (page?.files ?? [])
        .filter((f) => has(f.name, low) || has(f.editor, low))
        .slice(0, SOURCE_CAP),
    })),
    soft(api.contactsList(), (view) => ({
      contacts: (view?.items ?? [])
        .filter(
          (c) =>
            has(c.name, low) ||
            has(c.nickname, low) ||
            has(c.org, low) ||
            has(c.title, low) ||
            has(c.department, low) ||
            (c.emails ?? []).some((e) => has(e, low)) ||
            (c.phones ?? []).some((p) => has(p, low)),
        )
        .slice(0, SOURCE_CAP),
    })),
  ]);
  return {
    routines: [],
    alerts: [],
    reads: [],
    mails: [],
    files: [],
    contacts: [],
    ...parts.reduce<Partial<ExtraResults>>((all, part) => ({ ...all, ...part }), {}),
  };
}
