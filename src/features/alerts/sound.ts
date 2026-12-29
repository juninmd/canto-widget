import type { AgendaItem } from "../../lib/api";
import { playSound } from "./soundPlayer";
import { soundFor, type AlertSound } from "./soundPrefs";

/** Rings once for the alerts that just arrived, as chosen in Settings. */
export const playAlert = (events: AgendaItem[], prefs: AlertSound): Promise<void> => playSound(soundFor(events, prefs), prefs.volume);
