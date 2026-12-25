import { invoke } from "@tauri-apps/api/core";
import type { ExtendedRepeat, Repeat, Subtask, Task } from "./tasks";

export type HttpMethod = "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
/** A webhook's address and secret stay in Rust: only the host and whether there is a secret come back. */
export type RoutineAction =
  | { kind: "page"; url: string }
  | { kind: "program"; path: string; args: string }
  | { kind: "webhook"; method: HttpMethod; host: string; body: string; header: string; has_secret: boolean };
/** `null` in a webhook's `url` or `secret` keeps what is saved. */
export type RoutineActionDraft =
  | { kind: "page"; url: string }
  | { kind: "program"; path: string; args: string }
  | { kind: "webhook"; method: HttpMethod; url: string | null; body: string; header: string; secret: string | null };
export type RoutineDayState = "done" | "partial" | "missed" | "open" | "off";
export type RoutineStepResult = { step: string; ok: boolean; detail: string };
export type RoutineRun = { at: number; auto: boolean; results: RoutineStepResult[] };
export type Routine = {
  series: string;
  title: string;
  time: string | null;
  repeat: Repeat | null;
  extended_repeat: ExtendedRepeat | null;
  steps: Subtask[];
  estimate_min: number | null;
  paused: boolean;
  /** Today's task of the series; `null` on a day the routine skips. */
  today: Task | null;
  next_day: string | null;
  streak: number;
  best: number;
  /** Four weeks, oldest first, ending today. */
  history: { day: string; state: RoutineDayState }[];
  /** By step id; a step without one is checked by hand. */
  actions: Record<string, RoutineAction>;
  auto: boolean;
  /** Set to run alone and its time today went by without it. */
  late: boolean;
  last_run: RoutineRun | null;
};
export type RoutineDraft = {
  title: string;
  time: string | null;
  repeat: Repeat | null;
  extended_repeat: ExtendedRepeat | null;
  steps: { id: string | null; title: string; action: RoutineActionDraft | null }[];
};

type Change =
  | { kind: "save"; series: string | null; draft: RoutineDraft; auto: boolean }
  | { kind: "check"; id: string; step: string | null; done: boolean }
  | { kind: "pause"; series: string; paused: boolean }
  | { kind: "end"; series: string };

const change = (today: string, c: Change) => invoke<void>("routine_change", { today, change: c });

export const routinesApi = {
  routinesList: (today: string) => invoke<Routine[]>("routines_list", { today }),
  /** `series: null` creates. */
  routineSave: (today: string, series: string | null, draft: RoutineDraft, auto: boolean) =>
    change(today, { kind: "save", series, draft, auto }),
  /** `step: null` closes or reopens the whole routine. */
  routineCheck: (today: string, id: string, step: string | null, done: boolean) => change(today, { kind: "check", id, step, done }),
  routinePause: (today: string, series: string, paused: boolean) => change(today, { kind: "pause", series, paused }),
  routineEnd: (today: string, series: string) => change(today, { kind: "end", series }),
  /** `step: null` runs what is left today, or everything again once nothing is. */
  routineRun: (today: string, series: string, step: string | null) => invoke<RoutineRun>("routine_run", { today, series, step }),
  /** The system's file dialog; a program can only be saved after it comes out of here. */
  routinePickProgram: () => invoke<string | null>("routine_pick_program"),
};
