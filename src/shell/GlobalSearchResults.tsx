import type { AgendaItem } from "../lib/api";
import { t } from "../i18n";
import { SOURCE_CAP, type SearchResults } from "./globalSearchSources";
import type { SearchHit, SearchTarget } from "./globalSearchHit";
import { Group, Row } from "./GlobalSearchGroup";

type RowSpec = { key: string; text: string; hit: SearchHit };
type GroupSpec = { key: string; title: string; target: SearchTarget; more?: number; rows: RowSpec[] };

type Props = {
  query: string;
  results: SearchResults;
  events: AgendaItem[];
  mask: string;
  onNavigate: (target: SearchTarget, query: string, hit?: SearchHit) => void;
};

/** Every result group in one fixed order; the first row of the first group is what Enter opens. */
export default function GlobalSearchResults({ query, results, events, mask, onNavigate }: Props) {
  const q = query;
  const hit = (target: SearchTarget, extra: Partial<SearchHit> = {}): SearchHit => ({ tab: target, query: q, ...extra });
  const groups: GroupSpec[] = [];
  const add = (key: string, title: string, target: SearchTarget, rows: RowSpec[], more = 0) => {
    if (rows.length) groups.push({ key, title, target, rows, more });
  };
  const { tasks, otherTasks, notes, notesTotal, transcripts, repos, clips, routines, alerts, reads, mails, files, contacts } = results;

  add(
    "tasks",
    t("search.groupTasks"),
    "tasks",
    tasks.slice(0, SOURCE_CAP).map((x) => ({ key: x.id, text: x.title, hit: hit("tasks", { itemId: x.id }) })),
  );
  add(
    "planner",
    t("search.groupPlanner"),
    "planner",
    otherTasks.slice(0, SOURCE_CAP).map((x) => ({ key: x.id, text: x.title, hit: hit("planner", { itemId: x.id, day: x.day }) })),
    Math.max(otherTasks.length - SOURCE_CAP, 0),
  );
  add(
    "agenda",
    t("search.groupAgenda"),
    "agenda",
    events.slice(0, SOURCE_CAP).map((e) => ({ key: e.id, text: e.title, hit: hit("agenda", { itemId: e.id, meet: e.meet || undefined }) })),
    Math.max(events.length - SOURCE_CAP, 0),
  );
  add(
    "notes",
    t("search.groupNotes"),
    "notes",
    notes.map((n) => ({ key: n.id, text: n.title || t("search.untitled"), hit: hit("notes", { itemId: n.id, note: n }) })),
    Math.max(notesTotal - SOURCE_CAP, 0),
  );
  add(
    "transcripts",
    t("search.groupTranscripts"),
    "transcripts",
    transcripts.slice(0, SOURCE_CAP).map((x) => ({ key: x.name, text: x.name, hit: hit("transcripts", { itemId: x.name }) })),
    Math.max(transcripts.length - SOURCE_CAP, 0),
  );
  add(
    "repos",
    t("search.groupRepos"),
    repos[0]?.forge ?? "github",
    repos.slice(0, SOURCE_CAP).map((r) => ({ key: `${r.forge}:${r.repo.full_name}`, text: r.repo.full_name, hit: hit(r.forge) })),
    Math.max(repos.length - SOURCE_CAP, 0),
  );
  add(
    "clips",
    t("search.groupClipboard"),
    "clipboard",
    clips.slice(0, SOURCE_CAP).map((c) => ({ key: c.id, text: c.preview, hit: hit("clipboard", { itemId: c.id }) })),
  );
  add(
    "routines",
    t("search.groupRoutines"),
    "routines",
    routines.map((r) => ({ key: r.series, text: r.title, hit: hit("routines", { itemId: r.series }) })),
  );
  add(
    "alerts",
    t("search.groupAlerts"),
    "alerts",
    alerts.map((a) => ({ key: a.id, text: a.title, hit: hit("alerts", { itemId: a.id }) })),
  );
  add(
    "reads",
    t("search.groupReads"),
    "reads",
    reads.map((a) => ({ key: a.id, text: a.title, hit: hit("reads", { itemId: a.id }) })),
  );
  add(
    "gmail",
    t("search.groupGmail"),
    "gmail",
    mails.map((m) => ({ key: m.id, text: m.subject || m.from, hit: hit("gmail", { itemId: m.id }) })),
  );
  add(
    "gdrive",
    t("search.groupDrive"),
    "gdrive",
    files.map((f) => ({ key: f.id, text: f.name, hit: hit("gdrive", { itemId: f.id }) })),
  );
  add(
    "contacts",
    t("search.groupContacts"),
    "contacts",
    contacts.map((c) => ({ key: c.id, text: c.name, hit: hit("contacts", { itemId: c.id }) })),
  );

  const open = (row: SearchHit) => onNavigate(row.tab, row.query, row);
  return (
    <>
      {groups.map((group, gi) => (
        <Group key={group.key} title={group.title} more={group.more} onOpen={() => onNavigate(group.target, q)}>
          {group.rows.map((row, ri) => (
            <Row key={row.key} text={row.text} query={q} mask={mask} hit={row.hit} first={gi === 0 && ri === 0} onOpen={open} />
          ))}
        </Group>
      ))}
    </>
  );
}
