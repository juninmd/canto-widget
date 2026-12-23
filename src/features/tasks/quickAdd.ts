import type { Priority } from "../../lib/api";

export type QuickTask = { title: string; time: string | null; priority?: Priority; day?: string };
// "14h" alone stays in the title: "Estudar 2h" is a duration, not a reminder.
// Groups: 12-hour clock (2 hour, 3 minute, 4 a/p), "às 14h30" (5, 6), bare "18:00" (7, 8).
const TIME =
  /(^|\s)(?:(?:(?:[àa]s|at)\s+)?(\d{1,2})(?::(\d{2}))?\s?([ap])\.?m\.?|(?:[àa]s|at)\s+(\d{1,2})(?:h|:)(\d{2})?|(\d{1,2}):(\d{2}))(?=\s|$)/i;
// "9h às 10h": the reminder is the start, and the title keeps the range because it is the only place the end is written.
// Before 6h without "das" it reads as a duration: "Estudar 2h às 14h".
const RANGE = /(?:^|\s)(das\s+|from\s+)?(\d{1,2})(?:h|:)(\d{2})?\s*(?:[àa]s|a|até|to|-|–)\s*(\d{1,2})(?:h|:)(?:\d{2})?(?=\s|$)/i;
const PRIORITY_TOKEN: Record<string, Priority> = {
  alta: "high", high: "high", "1": "high",
  media: "medium", "média": "medium", medium: "medium", "2": "medium",
  baixa: "low", baja: "low", low: "low", "3": "low",
};

/** "!alta", "!média", "!baixa" (or !high/!medium/!low, !1/!2/!3) anywhere sets the priority and leaves the title. */
export function takePriority(input: string): { rest: string; priority?: Priority } {
  let priority: Priority | undefined;
  const rest = input.replace(/(^|\s)!(\p{L}+|[123])(?=\s|$)/giu, (whole, lead: string, word: string) => {
    const found = PRIORITY_TOKEN[word.toLowerCase()];
    if (!found || priority) return whole;
    priority = found;
    return lead;
  });
  return priority ? { rest: rest.replace(/\s+/g, " ").trim(), priority } : { rest: input };
}

const DAY_WORDS: Record<string, number> = {
  hoje: 0, today: 0, hoy: 0,
  "amanhã": 1, amanha: 1, tomorrow: 1, "mañana": 1, manana: 1,
};
const WEEKDAYS: Record<string, number> = {
  dom: 0, domingo: 0, seg: 1, segunda: 1, ter: 2, "terça": 2, terca: 2, qua: 3, quarta: 3,
  qui: 4, quinta: 4, sex: 5, sexta: 5, "sáb": 6, sab: 6, "sábado": 6, sabado: 6,
  sunday: 0, sun: 0, monday: 1, mon: 1, tuesday: 2, tue: 2, tues: 2, wednesday: 3, wed: 3,
  thursday: 4, thu: 4, thur: 4, thurs: 4, friday: 5, fri: 5, saturday: 6, sat: 6,
  lunes: 1, martes: 2, "miércoles": 3, miercoles: 3, jueves: 4, viernes: 5,
};
// The words that lead to a day leave with it ("na sexta", "até dia 25/12"), and so does the comma after it.
// Groups: what comes before (1) and the day (2).
const DAY_TOKEN =
  /(^|\s)(?:(?:na|no|nesta|neste|em|dia|para|pra|até|ate|on|by|for|until)\s+){0,2}(\p{L}+(?:-feira)?|\d{1,2}\/\d{1,2})[,;]?(?=\s|$)/giu;
// Weekdays that are also everyday words: "Segunda via do boleto", "Ter paciência", "Ler Dom Casmurro", "Buy sun cream".
const ALSO_A_WORD = /^(?:segunda|ter[cç]a|quarta|quinta|sexta|ter|dom|sun|sat|wed|mon)$/i;
/** What may follow such a word for it to still be a day: nothing, a time, or a word that starts the rest of the plan. */
const AFTER_WEEKDAY = /^\s*(?:$|(?:[àa]s\s+|at\s+)?\d{1,2}(?:h|:)|[àa]s\s+\d|(?:com|à|no|na|em|with)\s|de\s+(?:manhã|tarde|noite)(?:\s|$))/iu;
// "1/2 kg" is a fraction and "parcela 3/12" is a count, not dates.
const UNIT_AFTER = /^\s*(?:kg|g|l|ml|m|km|h|litros?|metros?|horas?|x[ií]caras?|copos?|colher(?:es)?|d[uú]zia|cups?|tsp|tbsp|hours?)(?:\s|$)/iu;
const COUNT_BEFORE = /(?:^|\s)(?:parcela|parte|p[aá]gina|cap[ií]tulo|etapa|aula|part|page|chapter|step|payment)$/iu;

const isDay = (token: string, before: string, after: string) =>
  token.includes("/") ? !UNIT_AFTER.test(after) && !COUNT_BEFORE.test(before) : !ALSO_A_WORD.test(token) || AFTER_WEEKDAY.test(after);

const ymd = (d: Date) => {
  const p = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
};

/** Resolves one token ("amanhã", "seg", "25/12") to a local YYYY-MM-DD, or null when it is not a day. */
function resolveDay(token: string, now: Date): string | null {
  const w = token.toLowerCase().replace(/-feira$/, "");
  const base = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const offset = DAY_WORDS[w];
  if (offset !== undefined) return ymd(new Date(base.getFullYear(), base.getMonth(), base.getDate() + offset));
  const wd = WEEKDAYS[w];
  if (wd !== undefined) {
    const ahead = ((wd - base.getDay() + 7) % 7) || 7; // the same weekday means next week
    return ymd(new Date(base.getFullYear(), base.getMonth(), base.getDate() + ahead));
  }
  const m = /^(\d{1,2})\/(\d{1,2})$/.exec(token);
  if (!m) return null;
  const [d, mo] = [Number(m[1]), Number(m[2])];
  // Scan up to 8 years so 29/02 finds the next leap year; a date invalid in every year (31/02) stays null.
  for (let year = base.getFullYear(); year <= base.getFullYear() + 8; year++) {
    const c = new Date(year, mo - 1, d);
    if (c.getMonth() !== mo - 1 || c.getDate() !== d) continue;
    if (c >= base) return ymd(c);
  }
  return null;
}

/** Takes the first day ("amanhã", "na sexta", "25/12") out of the text; everything else stays in the title. */
function takeDay(input: string, now: Date): { rest: string; day?: string } {
  for (const m of input.matchAll(DAY_TOKEN)) {
    const before = input.slice(0, m.index);
    const after = input.slice(m.index + m[0].length);
    const day = isDay(m[2], before, after) ? resolveDay(m[2], now) : null;
    if (!day) continue;
    const rest = (before.replace(/[,;]$/, "") + m[1] + after).replace(/\s+/g, " ").trim();
    return rest ? { rest, day } : { rest: input };
  }
  return { rest: input };
}

export function parseQuickTask(raw: string, now = new Date()): QuickTask {
  const { rest: noPriority, priority } = takePriority(raw);
  const { rest, day } = takeDay(noPriority, now);
  const parsed = parseTime(rest);
  // "!alta" alone leaves an empty title on purpose: the caller must ask for one instead of saving "!alta".
  return { ...parsed, ...(priority ? { priority } : {}), ...(day ? { day } : {}) };
}

const clock = (hour: number, minute: number) => `${String(hour).padStart(2, "0")}:${String(minute).padStart(2, "0")}`;

function parseTime(input: string): QuickTask {
  const range = RANGE.exec(input);
  if (range) {
    const [start, minute, end] = [Number(range[2]), Number(range[3] ?? 0), Number(range[4])];
    if (start <= 23 && end <= 23 && minute <= 59 && (range[1] || (start >= 6 && start <= end))) {
      return { title: input.trim(), time: clock(start, minute) };
    }
  }
  const m = TIME.exec(input);
  if (!m) return { title: input.trim(), time: null };
  let hour = Number(m[2] ?? m[5] ?? m[7]);
  const minute = Number(m[3] ?? m[6] ?? m[8] ?? 0);
  if (m[4]) {
    if (hour < 1 || hour > 12) return { title: input.trim(), time: null };
    hour = (hour % 12) + (m[4].toLowerCase() === "p" ? 12 : 0);
  }
  if (hour > 23 || minute > 59) return { title: input.trim(), time: null };
  const title = (input.slice(0, m.index) + m[1] + input.slice(m.index + m[0].length)).replace(/\s+/g, " ").trim();
  if (!title) return { title: input.trim(), time: null };
  return { title, time: clock(hour, minute) };
}
