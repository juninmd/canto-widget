import { useEffect, useRef } from "react";

/**
 * Runs `onFound` once per jump, once the destination list is ready, so a search hit can open the exact item
 * even when the tab had to load its data first. `seq` separates two jumps to the same id.
 */
export function useJumpTarget(
  id: string | undefined,
  seq: number | undefined,
  ready: boolean,
  onFound: (id: string) => void,
) {
  const done = useRef("");
  const latest = useRef(onFound);
  latest.current = onFound;
  useEffect(() => {
    if (!id || !ready) return;
    const key = `${seq ?? 0}:${id}`;
    if (done.current === key) return;
    done.current = key;
    latest.current(id);
  }, [id, seq, ready]);
}
