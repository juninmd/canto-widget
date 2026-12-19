import type { BrowseView } from "../components/ViewSwitch";
import { useStoredChoice } from "./useStoredChoice";

/** The view of one tab ("list", "grid", "table"), remembered between sessions. Storage can be blocked, so it never throws. */
export function useViewPref<V extends BrowseView>(tab: string, options: readonly V[]): [V, (view: V) => void] {
  return useStoredChoice(`canto.view.${tab}`, options, options[0]);
}
