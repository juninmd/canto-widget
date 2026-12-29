import { useEffect, useState } from "react";
import { api, errText, type AgendaItem, type Note, type TranscriptMeta } from "../../lib/api";
import { meetingNoteDraft, relatedNotes } from "../agenda/meetingNote";
import { CheckIcon, NoteIcon } from "../../components/Icons";
import { LOCALE, t } from "../../i18n";

const SEARCH_LIMIT = 30;
const RECENT_DAYS = 30;
const SHOWN_CHARS = 280;

/** The newest transcript of this meeting within the last weeks, or none. Names are matched by the meeting's title. */
export function recentTranscript(list: TranscriptMeta[], now = Date.now()): TranscriptMeta | null {
  const since = now - RECENT_DAYS * 86400_000;
  const fresh = list.filter((m) => m.modified_at >= since).sort((a, b) => b.modified_at - a.modified_at);
  return fresh[0] ?? null;
}

export type Prep = {
  /** Earlier notes of this meeting; null while the vault can't tell, and then no note can be made either. */
  notes: Note[] | null;
  last: TranscriptMeta | null;
  made: Note | null;
  error: string;
  create: () => void;
};

/** What helps before joining: earlier notes, the last transcript and one click to start today's note. */
export function useMeetingPrep(event: AgendaItem | null): Prep {
  const [notes, setNotes] = useState<Note[] | null>(null);
  const [last, setLast] = useState<TranscriptMeta | null>(null);
  const [made, setMade] = useState<Note | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    setNotes(null);
    setLast(null);
    setMade(null);
    setError("");
    if (!event) return;
    let live = true;
    api
      .notesSearch(event.title, SEARCH_LIMIT)
      .then((page) => live && setNotes(relatedNotes(page.items, event)))
      .catch(() => {});
    api
      .transcriptsList(event.title)
      .then((list) => live && setLast(recentTranscript(list ?? [])))
      .catch(() => {});
    return () => {
      live = false;
    };
  }, [event?.id]);

  const create = () => {
    if (!event) return;
    const { title, body, tags } = meetingNoteDraft(event);
    setError("");
    void api.noteSave({ title, body, tags }).then(setMade, (e) => setError(errText(e)));
  };
  return { notes, last, made, error, create };
}

/** "criar nota", then the way to the note it made. The label gives way on a narrow card. */
export function NoteButton({ prep, crowded, onOpenNotes }: { prep: Prep; crowded: boolean; onOpenNotes?: () => void }) {
  const { notes, made, error, create } = prep;
  if (notes === null) return null;
  const label = made ? t("alert.prep.created", { title: made.title }) : t("alert.prep.create");
  return (
    <>
      <button
        type="button"
        onClick={made ? onOpenNotes : create}
        aria-label={label}
        title={label}
        className="inline-flex h-8 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg bg-edge px-2.5 text-[13px] text-fg transition hover:brightness-125"
      >
        {made ? <CheckIcon /> : <NoteIcon />}
        <span className={crowded ? "hidden @[600px]:inline" : "hidden @[440px]:inline"}>{t(made ? "alert.event.openNote" : "alert.event.note")}</span>
      </button>
      {error && (
        <span role="alert" title={error} className="min-w-0 truncate text-[11px] text-danger">
          {error}
        </span>
      )}
    </>
  );
}

/** How the last meeting went and the notes taken then, under the agenda of this one. */
export function LastTime({ prep, onOpenNotes }: { prep: Prep; onOpenNotes?: () => void }) {
  const { last } = prep;
  const notes = prep.notes ?? [];
  if (!last && notes.length === 0) return null;
  // Code points, not UTF-16 units: a cut must never split a surrogate pair.
  const flat = last ? [...last.preview.replace(/\s+/g, " ").trim()] : [];
  const day = last && new Date(last.modified_at).toLocaleDateString(LOCALE, { day: "2-digit", month: "2-digit" });
  return (
    <section data-last-time className="mt-3 space-y-2 border-t border-edge pt-3 first:mt-0 first:border-0 first:pt-0">
      <h2 className="font-semibold text-fg first-letter:uppercase">{day ? t("alert.event.last", { date: day }) : t("alert.prep.related")}</h2>
      {last && (
        <p data-transcript title={last.name} className="break-words text-muted">
          {flat.slice(0, SHOWN_CHARS).join("")}
          {flat.length > SHOWN_CHARS && "…"}
        </p>
      )}
      {notes.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {notes.map((n) => (
            <FileChip key={n.id} label={n.title} title={t("alert.prep.open")} onClick={onOpenNotes} />
          ))}
        </div>
      )}
    </section>
  );
}

/** A note or an attachment to open. */
export function FileChip({ label, title, onClick }: { label: string; title: string; onClick?: () => void }) {
  return (
    <button type="button" title={title} onClick={onClick} className="inline-flex min-h-7 max-w-full items-center gap-1.5 rounded-lg bg-edge px-2.5 text-[13px] text-fg transition hover:brightness-125">
      <span aria-hidden="true" className="shrink-0 text-muted"><NoteIcon /></span>
      <span className="truncate">{label}</span>
    </button>
  );
}
