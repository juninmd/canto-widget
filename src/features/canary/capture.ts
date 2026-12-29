import { emit } from "@tauri-apps/api/event";
import { api, todayLocal } from "../../lib/api";
import { TASKS_CHANGED_EVENT } from "../alerts/alertEvents";
import { parseQuickTask, type QuickTask } from "../tasks/quickAdd";

/** Longer than this is a text to keep, not something to do. */
const TASK_CHARS = 140;
const TITLE_CHARS = 80;

export type Caught = { kind: "task"; quick: QuickTask } | { kind: "note"; title: string; body: string };

function link(text: string): URL | null {
  if (/\s/.test(text)) return null;
  try {
    const url = new URL(text);
    return url.protocol === "http:" || url.protocol === "https:" ? url : null;
  } catch {
    return null;
  }
}

const cut = (text: string) => {
  const chars = Array.from(text);
  return chars.length > TITLE_CHARS ? `${chars.slice(0, TITLE_CHARS - 1).join("").trimEnd()}…` : text;
};

/** What a dropped text becomes; `label` is the text of a dropped link, when the page gave one. */
export function catchText(raw: string, label = "", now = new Date()): Caught | null {
  const text = raw.trim();
  if (!text) return null;
  const url = link(text);
  if (url) return { kind: "note", title: cut(label.replace(/\s+/g, " ").trim() || `${url.host}${url.pathname}`.replace(/\/$/, "")), body: url.href };
  const [first] = text.split("\n");
  if (first !== text || text.length > TASK_CHARS) return { kind: "note", title: cut(first.trim()), body: text };
  const quick = parseQuickTask(text, now);
  return quick.title.trim() ? { kind: "task", quick } : null;
}

/** Text and links only: a file has no place to go here. */
export const holdsText = (d: DataTransfer) => !d.types.includes("Files") && (d.types.includes("text/uri-list") || d.types.includes("text/plain"));

export function readDrop(d: DataTransfer): Caught | null {
  // Lines starting with "#" are comments in this format.
  const uri = d.getData("text/uri-list").split(/\r?\n/).find((l) => l && !l.startsWith("#"));
  const html = uri ? d.getData("text/html") : "";
  // Parsed, never inserted: only the words of the link are read.
  const label = html ? (new DOMParser().parseFromString(html, "text/html").querySelector("a")?.textContent ?? "") : "";
  return catchText(uri || d.getData("text/plain"), label === uri ? "" : label);
}

/** Saves it and returns the id, for the undo. A task that lost its time or priority is not left half made. */
export async function keep(caught: Caught): Promise<string> {
  if (caught.kind === "note") return (await api.noteSave({ title: caught.title, body: caught.body, tags: [] })).id;
  const { title, day, time, priority } = caught.quick;
  const { id } = await api.taskAdd(title, day ?? todayLocal());
  try {
    if (time) await api.taskSetSchedule(id, time, null);
    if (priority) await api.taskSetPriority(id, priority);
  } catch (e) {
    await api.itemDelete(id);
    throw e;
  }
  await emit(TASKS_CHANGED_EVENT);
  return id;
}

export async function discard(id: string): Promise<void> {
  await api.itemDelete(id);
  await emit(TASKS_CHANGED_EVENT);
}
