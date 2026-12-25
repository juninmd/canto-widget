import type { Routine, RoutineAction, RoutineDayState } from "../../src/lib/api";
import { DAY } from "./data-vault";

type Step = { id: string; title: string; done?: boolean; action?: RoutineAction };

/** Four weeks from a string: `x` done, `/` partial, `-` missed, `.` off, `o` today. */
const weeks = (marks: string): Routine["history"] =>
  [...marks].map((m, i) => {
    const d = new Date(2026, 9, 9 - (marks.length - 1 - i));
    const pad = (n: number) => String(n).padStart(2, "0");
    const state = ({ x: "done", "/": "partial", "-": "missed", ".": "off", o: "open" } as Record<string, RoutineDayState>)[m];
    return { day: `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`, state };
  });

function routine(series: string, title: string, steps: Step[], extra: Partial<Routine>, isToday = true): Routine {
  const plain = steps.map((s) => ({ id: s.id, title: s.title, done: s.done ?? false }));
  return {
    series, title, time: null, repeat: { tipo: "dias_uteis" }, extended_repeat: null, steps: plain, estimate_min: null, paused: false,
    today: isToday ? { id: `${series}-${DAY}`, title, done: plain.every((s) => s.done), day: DAY, created_at: 0, updated_at: 0, subtasks: plain } : null,
    next_day: "2026-10-12", streak: 0, best: 0, history: weeks("............................"),
    actions: Object.fromEntries(steps.flatMap((s) => (s.action ? [[s.id, s.action]] : []))),
    auto: false, late: false, last_run: null, ...extra,
  };
}

/** One of each kind of step, one that failed, one that waits for another day. All addresses are fictitious. */
export const ROUTINES: Routine[] = [
  routine(
    "r1",
    "Começar o dia",
    [
      { id: "a", title: "Abrir os PRs do time", done: true, action: { kind: "page", url: "https://github.com/acme/atlas/pulls" } },
      { id: "b", title: "Abrir o editor", done: true, action: { kind: "program", path: "/usr/share/applications/Editor.desktop", args: "/projetos/atlas" } },
      { id: "c", title: "Avisar no canal que cheguei", action: { kind: "webhook", method: "POST", host: "hooks.example.com", body: '{"text":"bom dia"}', header: "Authorization", has_secret: true } },
      { id: "d", title: "Escolher as 3 prioridades" },
    ],
    {
      time: "08:30", auto: true, streak: 6, best: 12, history: weeks("..xxxxx..xxxxx..xx/xx..xxxxo"),
      last_run: {
        at: Date.parse("2026-10-09T08:30:00-03:00"), auto: true,
        results: [{ step: "a", ok: true, detail: "página aberta" }, { step: "b", ok: true, detail: "programa aberto" }, { step: "c", ok: false, detail: "HTTP 503 · serviço em manutenção" }],
      },
    },
  ),
  routine(
    "r2",
    "Encerrar o expediente",
    [
      { id: "e", title: "Anotar o que ficou pendente" },
      { id: "f", title: "Disparar o relatório do dia", action: { kind: "webhook", method: "POST", host: "relatorios.example.com", body: "", header: "", has_secret: false } },
      { id: "g", title: "Abrir a agenda de amanhã", action: { kind: "page", url: "https://calendar.example.com/amanha" } },
    ],
    { time: "18:00", streak: 7, best: 9, history: weeks("..xxxx-..xxxxx..x-xxx..xxxxo") },
  ),
  routine(
    "r3",
    "Revisão da semana",
    [
      { id: "h", title: "Abrir o quadro da sprint", action: { kind: "page", url: "https://board.example.com/sprint" } },
      { id: "i", title: "Escrever os destaques" },
    ],
    { time: "16:00", repeat: { tipo: "semanal", dia: 1 }, streak: 4, best: 4, history: weeks("..x......x......x......x....") },
    false,
  ),
];
