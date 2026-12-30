import { useEffect } from "react";
import type { DriveFilter, DriveKind } from "../../lib/api";
import { useJumpTarget } from "../../lib/useJumpTarget";

type Args = {
  item?: string;
  seq?: number;
  ready: boolean;
  setFilter: (filter: DriveFilter) => void;
  setKind: (kind: DriveKind) => void;
  setPath: (path: { id: string; name: string }[]) => void;
  setFocus: (id: string) => void;
};

/** A global-search hit resets the view to the same all-files search global search ran, then highlights that file. */
export function useDriveJump({ item, seq, ready, setFilter, setKind, setPath, setFocus }: Args) {
  useEffect(() => {
    if (!item) return;
    setFilter("all");
    setKind("");
    setPath([]);
  }, [item, seq, setFilter, setKind, setPath]);
  useJumpTarget(item, seq, ready, (id) => {
    setFocus(id);
    requestAnimationFrame(() => {
      const row = Array.from(document.querySelectorAll<HTMLElement>("[data-drive-file]")).find((el) => el.dataset.driveFile === id);
      row?.scrollIntoView?.({ block: "nearest" });
    });
  });
}
