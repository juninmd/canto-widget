import { useCallback, useEffect, useRef, useState } from "react";
import { api, errText, type GTask } from "../../lib/api";
import { googleGate } from "./google";
import { GoogleTaskCard, GoogleTaskRow } from "./GoogleTaskItem";
import { t } from "../../i18n";

type Props = { today: string; onError: (message: string) => void };

const OPEN_KEY = "canto.gtasksOpen";
const VIEW_KEY = "canto.gtasksView";
type View = "list" | "cards";
const savedView = (): View => {
  try {
    return localStorage.getItem(VIEW_KEY) === "cards" ? "cards" : "list";
  } catch {
    return "list";
  }
};
const savedOpen = () => {
  try {
    return localStorage.getItem(OPEN_KEY) !== "0";
  } catch {
    return true;
  }
};

/** Open tasks of the default Google Tasks list under the day's tasks, with their own capture. Without a Google
 *  login it stays out of the way: the Tasks tab is for everyone. */
export default function GoogleTasksSection({ today, onError }: Props) {
  const [tasks, setTasks] = useState<GTask[] | null>(null);
  const [draft, setDraft] = useState("");
  const [draftNotes, setDraftNotes] = useState("");
  const [withNotes, setWithNotes] = useState(false);
  const [editing, setEditing] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [open, setOpen] = useState(savedOpen);
  const [view, setView] = useState<View>(savedView);
  const [expanded, setExpanded] = useState<ReadonlySet<string>>(new Set());
  const field = useRef<HTMLInputElement>(null);
  const list = useRef<HTMLUListElement>(null);

  const load = useCallback(async () => {
    try {
      setTasks(await api.gtasksList());
    } catch (e) {
      if (googleGate(errText(e)) === null) onError(errText(e));
      setTasks(null);
    }
  }, [onError]);

  useEffect(() => {
    void load();
  }, [load]);

  if (tasks === null) return null;

  const add = async () => {
    const title = draft.trim();
    if (!title || busy) return;
    setBusy(true);
    try {
      const task = await api.gtasksAdd(title, draftNotes.trim());
      setTasks((list) => [...(list ?? []), task]);
      setDraft("");
      setDraftNotes("");
    } catch (e) {
      onError(errText(e));
    } finally {
      setBusy(false);
    }
  };
  const save = async (task: GTask, title: string, notes: string) => {
    if (busy) return;
    setBusy(true);
    try {
      const saved = await api.gtasksUpdate(task.id, title, notes);
      setTasks((list) => list?.map((x) => (x.id === task.id ? saved : x)) ?? null);
      setEditing(null);
    } catch (e) {
      onError(errText(e));
    } finally {
      setBusy(false);
    }
  };
  const pick = (next: View) => {
    setView(next);
    try {
      localStorage.setItem(VIEW_KEY, next);
    } catch {
      // A blocked storage only forgets the choice.
    }
  };
  const edit = (task: GTask) => ({
    editing: editing === task.id,
    busy,
    onEdit: () => setEditing(task.id),
    onCancel: () => setEditing(null),
    onSave: (title: string, notes: string) => void save(task, title, notes),
  });
  const toggle = (id: string) =>
    setExpanded((prev) => {
      const next = new Set(prev);
      if (!next.delete(id)) next.add(id);
      return next;
    });
  const complete = async (task: GTask) => {
    // The checked row leaves under the focus: hand it to the next row's box, the previous one's, or the capture.
    const boxes = [...(list.current?.querySelectorAll<HTMLButtonElement>("button[data-gtask-done]") ?? [])];
    const at = boxes.findIndex((b) => b.dataset.gtaskDone === task.id);
    if (at >= 0 && boxes[at] === document.activeElement) (boxes[at + 1] ?? boxes[at - 1] ?? field.current)?.focus();
    setTasks((list) => list?.filter((x) => x.id !== task.id) ?? null);
    try {
      await api.gtasksComplete(task.id);
    } catch (e) {
      onError(errText(e));
      void load();
    }
  };

  return (
    <section aria-label={t("gtasks.title")} className={`wx-glass flex shrink-0 flex-col gap-1 overflow-y-auto p-2 ${view === "cards" ? "max-h-[62%]" : "max-h-[38%]"}`}>
      <div className="flex items-center gap-1">
      <h3 className="min-w-0 flex-1">
        <button
          type="button"
          aria-expanded={open}
          onClick={() => {
            setOpen(!open);
            try {
              localStorage.setItem(OPEN_KEY, open ? "0" : "1");
            } catch {
              // A blocked storage only forgets the choice.
            }
          }}
          className="canto-hit flex w-full items-center gap-1 px-1 text-[11px] uppercase tracking-wider text-faint hover:text-fg"
        >
          <span className="flex-1 text-left">
            {t("gtasks.title")} · {tasks.length}
          </span>
          <span aria-hidden="true" className={`transition-transform ${open ? "rotate-180" : ""}`}>
            ▾
          </span>
        </button>
      </h3>
      {open && (
        <div role="group" aria-label={t("gtasks.view")} className="flex shrink-0 gap-0.5">
          {(["list", "cards"] as const).map((v) => (
            <button
              key={v}
              type="button"
              aria-pressed={view === v}
              onClick={() => pick(v)}
              className={`canto-hit rounded-md px-1.5 text-[10px] ${view === v ? "bg-accent/15 text-accent" : "text-faint hover:text-fg"}`}
            >
              {t(v === "list" ? "gtasks.viewList" : "gtasks.viewCards")}
            </button>
          ))}
        </div>
      )}
      </div>
      {open && (
        <>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              void add();
            }}
            className="flex flex-col gap-1"
          >
            <div className="flex items-center gap-1">
              <input
                value={draft}
                ref={field}
                onChange={(e) => setDraft(e.target.value)}
                readOnly={busy}
                aria-busy={busy}
                maxLength={1024}
                placeholder={t("gtasks.add")}
                aria-label={t("gtasks.add")}
                className="canto-field w-full rounded-lg border border-edge bg-panel px-2.5 py-1.5 text-xs text-fg outline-none placeholder:text-faint focus:border-accent"
              />
              <button
                type="button"
                aria-pressed={withNotes}
                onClick={() => setWithNotes(!withNotes)}
                className={`canto-hit shrink-0 rounded-md px-1.5 text-[11px] ${withNotes ? "bg-accent/15 text-accent" : "text-faint hover:text-fg"}`}
              >
                {t("gtasks.notesToggle")}
              </button>
            </div>
            {withNotes && (
              <textarea
                value={draftNotes}
                onChange={(e) => setDraftNotes(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) {
                    e.preventDefault();
                    void add();
                  }
                }}
                readOnly={busy}
                maxLength={8192}
                rows={3}
                placeholder={t("gtasks.notes")}
                aria-label={t("gtasks.notes")}
                className="canto-field w-full resize-y rounded-lg border border-edge bg-panel px-2.5 py-1.5 text-xs text-fg outline-none placeholder:text-faint focus:border-accent"
              />
            )}
          </form>
          {tasks.length === 0 && <p className="px-1 py-1 text-[11px] text-faint">{t("gtasks.empty")}</p>}
          <ul
            ref={list}
            className={view === "cards" ? "grid grid-cols-[repeat(auto-fill,minmax(11rem,1fr))] gap-1.5" : undefined}
          >
            {tasks.map((task) =>
              view === "cards" ? (
                <GoogleTaskCard key={task.id} task={task} today={today} onComplete={(x) => void complete(x)} {...edit(task)} />
              ) : (
                <GoogleTaskRow
                  key={task.id}
                  task={task}
                  today={today}
                  onComplete={(x) => void complete(x)}
                  expanded={expanded.has(task.id)}
                  onToggle={() => toggle(task.id)}
                  {...edit(task)}
                />
              ),
            )}
          </ul>
        </>
      )}
    </section>
  );
}
