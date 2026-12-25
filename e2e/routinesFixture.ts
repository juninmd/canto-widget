import type { Page } from "@playwright/test";
import type { Routine, RoutineAction, RoutineDraft } from "../src/lib/api";

/** A stand-in for the Rust side of Rotinas, for one page: saves, checks, pauses and "runs" what it is given. */
export async function mockRoutines(page: Page, seed: Routine[], failing: string[] = []) {
  await page.addInitScript(
    ({ seed, failing }) => {
      type Change =
        | { kind: "save"; series: string | null; draft: RoutineDraft; auto: boolean }
        | { kind: "check"; id: string; step: string | null; done: boolean }
        | { kind: "pause"; series: string; paused: boolean }
        | { kind: "end"; series: string };
      const w = window as unknown as { __TAURI_INTERNALS__: { invoke: (cmd: string, args?: Record<string, unknown>) => Promise<unknown> } };
      const base = w.__TAURI_INTERNALS__.invoke;
      let list = structuredClone(seed);
      let seq = 1;
      const view = (a: RoutineDraft["steps"][number]["action"], old?: RoutineAction): RoutineAction | null => {
        if (!a || a.kind !== "webhook") return a;
        const saved = old?.kind === "webhook" ? old : null;
        return { kind: "webhook", method: a.method, host: a.url ? new URL(a.url).hostname : (saved?.host ?? ""), body: a.body, header: a.header, has_secret: !!a.secret || (a.secret === null && !!saved?.has_secret) };
      };
      const check = (r: Routine, step: string | null, done: boolean) => {
        const task = r.today!;
        const steps = task.subtasks ?? [];
        if (step) steps.find((s) => s.id === step)!.done = done;
        else if (!done) steps.forEach((s) => (s.done = false));
        task.done = step ? steps.every((s) => s.done) : done;
        r.history[r.history.length - 1].state = task.done ? "done" : "open";
      };
      const save = (c: Extract<Change, { kind: "save" }>, today: string) => {
        const old = list.find((r) => r.series === c.series);
        const steps = c.draft.steps.map((s) => ({ id: s.id ?? `s${seq++}`, title: s.title, done: false }));
        const actions = Object.fromEntries(c.draft.steps.flatMap((s, i) => { const a = view(s.action, old?.actions[s.id ?? ""]); return a ? [[steps[i].id, a]] : []; }));
        const series = c.series ?? `r${seq++}`;
        const next: Routine = {
          estimate_min: null, paused: false, next_day: null, streak: 0, best: 0, late: false, last_run: null,
          history: Array.from({ length: 28 }, (_, i) => ({ day: today, state: i === 27 ? "open" as const : "off" as const })),
          ...old,
          series, title: c.draft.title, time: c.draft.time, repeat: c.draft.repeat, extended_repeat: c.draft.extended_repeat, steps, actions, auto: c.auto,
          today: { id: `${series}-${today}`, title: c.draft.title, done: false, day: today, created_at: 0, updated_at: 0, subtasks: structuredClone(steps) },
        };
        list = old ? list.map((r) => (r === old ? next : r)) : [...list, next];
      };
      w.__TAURI_INTERNALS__.invoke = async (cmd, args = {}) => {
        const today = String(args.today);
        if (cmd === "routines_list") return structuredClone(list);
        if (cmd === "routine_pick_program") return "/usr/share/applications/Editor.desktop";
        if (cmd === "routine_change") {
          const c = args.change as Change;
          if (c.kind === "save") save(c, today);
          if (c.kind === "check") check(list.find((r) => r.today?.id === c.id)!, c.step, c.done);
          if (c.kind === "pause") list = list.map((r) => (r.series === c.series ? { ...r, paused: c.paused } : r));
          if (c.kind === "end") list = list.filter((r) => r.series !== c.series);
          return null;
        }
        if (cmd !== "routine_run") return base(cmd, args);
        const r = list.find((x) => x.series === args.series)!;
        const steps = (r.today?.subtasks ?? r.steps).filter((s) => r.actions[s.id] && (args.step ? s.id === args.step : !s.done));
        const results = steps.map((s) => {
          const ok = !failing.includes(s.id);
          const detail = { page: "página aberta", program: "programa aberto", webhook: "HTTP 200 · ok" }[r.actions[s.id].kind];
          if (ok && r.today) check(r, s.id, true);
          return { step: s.id, ok, detail: ok ? detail : "HTTP 500 · erro interno" };
        });
        const kept = args.step ? (r.last_run?.results ?? []).filter((x) => x.step !== args.step) : [];
        r.last_run = { at: Date.now(), auto: false, results: [...kept, ...results] };
        r.late = false;
        return r.last_run;
      };
    },
    { seed, failing },
  );
}
