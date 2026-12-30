import { sharedChoice } from "../../lib/sharedChoice";

const KEY = "canto.alerts.display";
const CHANGED = "canto://alert-display";

export type AlertMode = "card" | "stack";
export type AlertLayout = "h" | "v";
/** One line per alert, an icon on the screen edge, a counter on the pill, or the whole card at once. */
export const ALERT_STYLES = ["line", "edge", "pill", "card"] as const;
export type AlertStyle = (typeof ALERT_STYLES)[number];
/** Which alerts open their details as they arrive; the card style always does. */
export const ARRIVES_OPEN = ["none", "meeting", "severe"] as const;
export type ArrivesOpen = (typeof ARRIVES_OPEN)[number];
/** Seconds an alert stays up before it closes itself; the settings offer exactly these. */
export const AUTO_CLOSE_CHOICES = [5, 10, 15, 30, 60, 300] as const;
/** Where the face of who opened the pull request goes on its notification. */
export const AVATAR_SIDES = ["none", "left", "right"] as const;
export type AvatarSide = (typeof AVATAR_SIDES)[number];
export type AlertDisplay = { style: AlertStyle; arrive: ArrivesOpen; mode: AlertMode; layout: AlertLayout; autoClose: boolean; seconds: number; avatar: AvatarSide };

export const DEFAULT_DISPLAY: AlertDisplay = { style: "line", arrive: "meeting", mode: "card", layout: "h", autoClose: false, seconds: 15, avatar: "left" };

/** Anything unknown in storage falls back to the default, so an older or hand-edited value never breaks the pop-up. */
export function parseDisplay(raw: string | null): AlertDisplay {
  try {
    const v = JSON.parse(raw ?? "{}") as Partial<AlertDisplay>;
    return {
      style: ALERT_STYLES.find((k) => k === v.style) ?? DEFAULT_DISPLAY.style,
      arrive: ARRIVES_OPEN.find((k) => k === v.arrive) ?? DEFAULT_DISPLAY.arrive,
      mode: v.mode === "stack" ? "stack" : "card",
      layout: v.layout === "v" ? "v" : "h",
      autoClose: v.autoClose === true,
      seconds: (AUTO_CLOSE_CHOICES as readonly number[]).includes(v.seconds as number) ? (v.seconds as number) : DEFAULT_DISPLAY.seconds,
      avatar: AVATAR_SIDES.find((k) => k === v.avatar) ?? DEFAULT_DISPLAY.avatar,
    };
  } catch {
    return DEFAULT_DISPLAY;
  }
}

export const { load: loadDisplay, save: saveDisplay, useChoice: useAlertDisplay } = sharedChoice<AlertDisplay>(KEY, CHANGED, parseDisplay);

export const secondsLabel = (s: number) => (s >= 60 ? `${s / 60}min` : `${s}s`);
