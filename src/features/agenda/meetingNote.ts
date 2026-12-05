import type { AgendaItem, Note } from "../../lib/api";
import { startOf, whenLabel } from "./agenda";
import { fold, foldIncludes } from "../../lib/fold";
import { LOCALE, t } from "../../i18n";

/** A note a person would keep for this meeting: when, who, the agenda from the invite and room to write. */
export function meetingNoteDraft(event: AgendaItem): { title: string; body: string; tags: string[] } {
  const day = startOf(event).toLocaleDateString(LOCALE, { day: "2-digit", month: "2-digit" });
  const names = (event.attendees ?? []).map((g) => g.name || g.email);
  const lines = [`**${t("alert.prep.note.when")}:** ${whenLabel(event)}`];
  if (names.length > 0) lines.push("", `## ${t("alert.prep.note.guests")}`, "", ...names.map((n) => `- ${n}`));
  if (event.description) lines.push("", `## ${t("alert.prep.note.agenda")}`, "", event.description);
  lines.push("", `## ${t("alert.prep.note.notes")}`, "");
  return { title: `${event.title} · ${day}`, body: lines.join("\n"), tags: [t("alert.prep.note.tag")] };
}

/** Earlier notes about the same meeting: a title that contains the event's, newest first as the search returns them. */
export function relatedNotes(notes: Note[], event: AgendaItem, max = 3): Note[] {
  const needle = fold(event.title.trim());
  if (!needle) return [];
  return notes.filter((n) => foldIncludes(n.title, needle)).slice(0, max);
}
