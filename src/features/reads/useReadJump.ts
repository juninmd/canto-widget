import type { ReadArticle } from "../../lib/api";
import { useJumpTarget } from "../../lib/useJumpTarget";

type Args = {
  item?: string;
  seq?: number;
  items?: ReadArticle[];
  setQuery: (query: string) => void;
  setSeen: (seen: "unread" | "read" | null) => void;
  setSource: (source: string | null) => void;
  setHighlight: (id: string) => void;
};

/** Opens the exact article from global search, dropping the search and filters that could hide it. */
export function useReadJump({ item, seq, items, setQuery, setSeen, setSource, setHighlight }: Args) {
  useJumpTarget(item, seq, items !== undefined, (id) => {
    setSeen(null);
    setSource(null);
    setQuery("");
    setHighlight(id);
    requestAnimationFrame(() => {
      const card = Array.from(document.querySelectorAll<HTMLElement>("[data-read]")).find((el) => el.dataset.read === id);
      card?.scrollIntoView?.({ block: "nearest" });
    });
  });
}
