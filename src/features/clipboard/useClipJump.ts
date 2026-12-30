import { useEffect, type RefObject } from "react";
import { useJumpTarget } from "../../lib/useJumpTarget";

type Args = {
  item?: string;
  seq?: number;
  ready: boolean;
  list: RefObject<HTMLDivElement | null>;
  clearQuery: () => void;
};

/** Clears the filter for an exact clip jump, then reveals and focuses that card once the list answers. */
export function useClipJump({ item, seq, ready, list, clearQuery }: Args) {
  useEffect(() => {
    if (item) clearQuery();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [item, seq]);
  useJumpTarget(item, seq, ready, (id) => {
    const root = list.current;
    if (!root) return;
    const card = Array.from(root.querySelectorAll<HTMLElement>("[data-clip-id]")).find((el) => el.dataset.clipId === id);
    card?.scrollIntoView?.({ block: "nearest" });
    card?.querySelector<HTMLElement>("[data-clip-copy]")?.focus();
  });
}
