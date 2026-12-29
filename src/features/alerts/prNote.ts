import type { AgendaItem } from "../../lib/api";
import { kindOf } from "./alerts";

/** Verdicts and comments: a first line that says what the header already does, then the words of whoever wrote them. */
const WITH_WORDS = new Set(["approved", "changes", "ready", "conflict", "comment"]);

/** What the alert says beyond its reason, its author and the PR itself; all of it when the forge did not answer. */
export function noteOf(event: AgendaItem, answered: boolean): string {
  const text = (event.description ?? "").trim();
  if (!answered || kindOf(event) === "mention") return text;
  if (event.tag === "reply") return text.replace(/^@[\w.-]+(:\s*|$)/, "");
  return WITH_WORDS.has(event.tag ?? "") ? text.split("\n").slice(1).join("\n").trim() : "";
}
