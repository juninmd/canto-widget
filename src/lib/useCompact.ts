import { useState } from "react";

/** Whether a tab shows its rows in the compact one-column form, remembered per tab. Off by default. */
export function useCompact(tab: string): [boolean, (on: boolean) => void] {
  const key = `canto.compact.${tab}`;
  const [on, setOn] = useState(() => {
    try {
      return localStorage.getItem(key) === "1";
    } catch {
      return false;
    }
  });
  return [
    on,
    (next) => {
      setOn(next);
      try {
        localStorage.setItem(key, next ? "1" : "0");
      } catch {
        // the choice lasts until the window closes
      }
    },
  ];
}
