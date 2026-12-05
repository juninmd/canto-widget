import { block, useLexer, type Render } from "../../lib/markdown";
import { highlight } from "../../lib/highlight";
import { stripImageRefs } from "./noteImages";
import { noteSnippet } from "./noteSnippet";

/** A card only shows its first lines: lexing a 100 KB note for them would stall a long list. */
const MAX_SOURCE = 2000;
const MAX_BLOCKS = 6;

/** The first lines, or the lines around the first search match when it sits further down. */
function head(body: string, query: string): string {
  const text = noteSnippet(stripImageRefs(body), query);
  if (text.length <= MAX_SOURCE) return text;
  const cut = text.lastIndexOf("\n", MAX_SOURCE);
  const end = cut > 0 ? cut : MAX_SOURCE;
  // A cut between the halves of a surrogate pair would render as a replacement char.
  const last = text.charCodeAt(end - 1);
  return text.slice(0, last >= 0xd800 && last <= 0xdbff ? end - 1 : end);
}

/** The start of a note rendered like the editor shows it (titles, lists, checklists, code), clipped to a few lines. */
export default function NotePreview({ body, query, className = "", compact = false }: { body: string; query: string; className?: string; compact?: boolean }) {
  const lexer = useLexer("block");
  const tokens = lexer(head(body, query)).filter((t) => t.type !== "space").slice(0, compact ? 3 : MAX_BLOCKS);
  if (tokens.length === 0) return null;
  // Links stay text: the whole card is already a button.
  const render: Render = { text: (text) => highlight(text, query) };
  return (
    <div
      className={`mt-0.5 space-y-0.5 overflow-hidden break-words text-xs text-muted ${
        compact ? "max-h-14 [mask-image:linear-gradient(to_bottom,black_2.5rem,transparent_3.5rem)]" : "max-h-24 [mask-image:linear-gradient(to_bottom,black_4.5rem,transparent_6rem)]"
      } ${className}`}
    >
      {tokens.map((t, i) => block(t, render, `b${i}`))}
    </div>
  );
}
