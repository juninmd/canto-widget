import { t } from "../../i18n";
import { highlight } from "../../lib/highlight";
import type { MatchPart } from "./taskSearchMatch";

const LABEL: Record<"subtask" | "context", Parameters<typeof t>[0]> = {
  subtask: "tasks.match.subtask",
  context: "tasks.match.context",
};

type Props = { parts: MatchPart[]; query: string };

/** Read-only reason lines under a filtered task title, capped by taskSearchMatches. */
export default function TaskMatchHint({ parts, query }: Props) {
  const hints = parts.filter((part): part is Exclude<MatchPart, { kind: "title" }> => part.kind !== "title");
  if (hints.length === 0) return null;
  return (
    <span className="flex flex-col gap-0.5 text-[11.5px] text-faint">
      {hints.map((part, index) => (
        <span key={`${part.kind}-${index}`}>
          <span className="font-medium text-muted">↳ {t(LABEL[part.kind])}</span>{" "}
          <span className={part.kind === "subtask" && part.done ? "canto-strike line-through" : undefined}>
            {highlight(part.text, query)}
          </span>
        </span>
      ))}
    </span>
  );
}
