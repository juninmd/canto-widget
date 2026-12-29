import { useEffect, useRef, useState } from "react";
import { emit } from "@tauri-apps/api/event";
import { api, errText, todayLocal, type StripConfig, type StripSnapshot } from "../../lib/api";
import { t } from "../../i18n";
import { useDoNotDisturb } from "../alerts/doNotDisturb";
import { OPEN_TAB_EVENT, TASKS_CHANGED_EVENT } from "../alerts/alertEvents";
import { fallKey, moodOf, newsOf, type News } from "../canary/mood";
import { helperOf } from "../canary/helper";
import type { Mood } from "../canary/sprites";
import { DISMISSED, isFresh, openTips, poses, sayTip, tipsOf, type Tip } from "../canary/tips";
import { FOCUS_START_EVENT, type FocusAsk } from "./sharedFocus";
import { said } from "./StripNews";
import { completeTask } from "./useCompleteNext";
import { useTold } from "./useTold";

/** More than this and the bird would crowd the day out. */
const NEWS_MAX = 3;
const PAUSE_MS = 5 * 60_000;
const NOTICE_MS = 4_000;
/** With an undo on it, long enough to read and reach. */
const UNDO_MS = 9_000;

/** Who speaks first when several have something to say. */
const RANK: readonly Mood[] = ["faint", "helmet", "rain", "sing", "pause", "party", "wave", "peck", "letter"];
const byRank = (a: { mood: Mood }, b: { mood: Mood }) => RANK.indexOf(a.mood) - RANK.indexOf(b.mood);

/** `own`: names a repository, a person, a task or a place, which privacy mode blurs. */
export type Line = { key: string; mood: Mood; text: string; aside?: string; own: "aside" | "all" | null };
export type Notice = { mood: Mood; text: string; undo?: () => void };
export type Bird = {
  mood: Mood;
  name: string;
  news: News[];
  look: (n: News) => void;
  tip: Tip | null;
  line: Line | null;
  notice: Notice | null;
  /** When the pause it is keeping ends. */
  pauseUntil: number | null;
  say: (n: Notice) => void;
  act: { focus: () => void; other: (() => void) | null; complete: () => void; pause: () => void; back: () => void; tomorrow: () => void; open: (tab: string) => void; dismiss: () => void };
};

const newsKey = (n: News) => (n.mood === "faint" ? fallKey(n.broken) : n.mood === "sing" ? `sing:${n.passed}` : n.mood);

function tomorrow(): string {
  const d = new Date();
  return todayLocal(new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1));
}

/** The bird of this snapshot, or `null` with it switched off: its pose, what it says and what each answer does. */
export function useBird(cfg: StripConfig | null, snap: StripSnapshot | null, focused: boolean): Bird | null {
  const helper = helperOf(cfg);
  // What broke and was looked at, and the tasks already dealt with, are forgotten with the window.
  const [seen, setSeen] = useState<ReadonlySet<string>>(new Set());
  const [gone, setGone] = useState<ReadonlySet<string>>(new Set());
  const [turn, setTurn] = useState(0);
  const [notice, setNotice] = useState<Notice | null>(null);
  const [rest, setRest] = useState<number | null>(null);
  const dnd = useDoNotDisturb();
  const { told, tell, spoken } = useTold();
  const clearing = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(clearing.current), []);

  const now = Date.now();
  const canary = snap?.canary ?? null;
  // The pause is a do not disturb of its own: ended anywhere, it ends here too.
  const pauseUntil = rest !== null && now < rest && dnd.state.active && dnd.state.untilMs === rest ? rest : null;
  const sleeping = !!canary && (canary.quiet || focused);
  const news = canary ? newsOf(canary, seen) : [];
  const tips = openTips(snap?.helper ? tipsOf(snap.helper, gone, turn, now) : [], told);
  // In focus nothing new to start, and no pause, is offered.
  const offered = focused ? tips.filter((tip) => tip.mood !== "letter" && tip.mood !== "pause") : tips;

  const lines: Line[] = [
    ...news
      .filter((n) => !(n.mood === "faint" && seen.has(fallKey(n.broken))) && isFresh(spoken, newsKey(n), now))
      .map((n): Line => ({ key: newsKey(n), mood: n.mood, text: said(n).title, aside: said(n).detail, own: "aside" })),
    ...tips
      .filter((tip) => isFresh(told, tip.key, now))
      .map((tip): Line => {
        const { line, aside } = sayTip(tip, now);
        return { key: tip.key, mood: tip.mood, text: line, aside, own: tip.mood === "letter" || tip.mood === "party" ? "all" : "aside" };
      }),
  ].sort(byRank);
  const next = !canary || sleeping ? null : (lines[0] ?? null);
  // Told by the pose alone, it counts as told all the same.
  const line = helper.voice === "pose" ? null : next;
  const lineKey = next?.key ?? null;
  const present = news.map(newsKey).join("|");
  useEffect(() => tell(lineKey, present), [lineKey, present, tell]);

  if (!canary) return null;

  const awake = [{ mood: moodOf(canary, false, seen) }, ...tips.filter((tip) => poses(tip, told, now))].filter((m) => m.mood !== "idle").sort(byRank);
  const mood = notice?.mood ?? (pauseUntil ? "pause" : sleeping ? "sleep" : (awake[0]?.mood ?? "idle"));
  const tip = pauseUntil ? null : (offered[0] ?? null);

  const say = (n: Notice) => {
    clearTimeout(clearing.current);
    setNotice(n);
    clearing.current = setTimeout(() => setNotice(null), n.undo ? UNDO_MS : NOTICE_MS);
  };
  const failed = (e: unknown) => say({ mood: "idle", text: errText(e) });
  const hide = (...ids: string[]) => setGone((g) => new Set([...g, ...ids]));
  const show = (...ids: string[]) => setGone((g) => new Set([...g].filter((id) => !ids.includes(id))));
  const answer = (key: string) => tell(key, present, DISMISSED);
  const pick = tip?.mood === "letter" ? tip.pick : null;

  async function move(ids: string[], day: string) {
    for (const id of ids) await api.taskMoveDay(id, day);
    await emit(TASKS_CHANGED_EVENT);
  }

  return {
    mood,
    name: helper.name || t("strip.tip.name"),
    news: news.slice(0, NEWS_MAX),
    look: (n) => n.mood === "faint" && setSeen((s) => new Set(s).add(fallKey(n.broken))),
    tip,
    line,
    notice,
    pauseUntil,
    say,
    act: {
      focus: () => {
        if (!pick || !tip) return;
        const ask: FocusAsk = { id: pick.id, title: pick.title, estimateMin: pick.estimate_min, trackedSecs: pick.tracked_secs };
        void emit(FOCUS_START_EVENT, ask).then(() => answer(tip.key), failed);
      },
      other: snap?.helper && snap.helper.next.filter((p) => !gone.has(p.id)).length > 1 ? () => setTurn((n) => n + 1) : null,
      complete: () => {
        if (!pick) return;
        hide(pick.id);
        void completeTask(pick.id).then(() => say({ mood: "wave", text: t("strip.tip.done") }), (e) => (show(pick.id), failed(e)));
      },
      pause: () => {
        if (tip?.mood !== "pause") return;
        const until = Date.now() + PAUSE_MS;
        void api.dndSet(until).then(() => (setRest(until), answer(tip.key)), failed);
      },
      back: () => void dnd.stop().then(() => setRest(null)),
      tomorrow: () => {
        if (tip?.mood !== "wave") return;
        const ids = tip.open.map((o) => o.id);
        hide(...ids);
        const undo = () => void move(ids, todayLocal()).then(() => (show(...ids), say({ mood: "idle", text: t("strip.tip.undone") })), failed);
        void move(ids, tomorrow()).then(() => (answer(tip.key), say({ mood: "wave", text: t("strip.tip.moved", { n: ids.length }), undo })), (e) => (show(...ids), failed(e)));
      },
      open: (tab) => {
        if (tip) answer(tip.key);
        void emit(OPEN_TAB_EVENT, tab);
        void api.mainShow();
      },
      dismiss: () => tip && answer(tip.key),
    },
  };
}
