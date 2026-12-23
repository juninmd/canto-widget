import { useEffect, useState } from "react";
import { api } from "../../lib/api";

/** Unread mentions known before the mentions list itself opens. */
export function useMentionsBadge(): number {
  const [known, setKnown] = useState(0);
  useEffect(() => {
    api.mentionsUnread().then((n) => typeof n === "number" && setKnown(n), () => {});
  }, []);
  return known;
}
