/**
 * The canary, drawn as text: 16 by 12 pixels a frame, one letter per color. Drawn here and not in a file so it takes
 * no request, scales without blur and can be read in a diff.
 */
export const FRAME_W = 16;
export const FRAME_H = 12;

export const COLORS: Record<string, string> = {
  y: "#ffd23f",
  l: "#ffeb94",
  d: "#eda21b",
  b: "#f0752b",
  e: "#33200a",
  c: "#ff9c70",
  f: "#c9691c",
  k: "#8a5a1c",
  h: "#f4f6fa",
  r: "#e5484d",
  n: "var(--color-accent)",
};

const BODY = ["....yyyyyyyl....", "...ddddyyyll....", "..dddkddyyll....", ".dddkddyylll....", "kkddyyyylll.....", "kk...f..f.......", "....ff.ff......."];
const HEAD = ["................", "......yyyy......", ".....yyyyyy.....", ".....yyyeyybb...", ".....yyyycyb...."];
const swap = (rows: readonly string[], at: Record<number, string>) => rows.map((row, i) => at[i] ?? row);

const STAND = [...HEAD, ...BODY];
const BLINK = swap(STAND, { 3: ".....yyydyybb..." });
/** Looks over its shoulder. */
const LOOK = swap(STAND, { 1: ".....yyyy.......", 2: "....yyyyyy......", 3: "..bbyyeyyy......", 4: "...byycyyy......" });
const HELMET = { 0: "......rrrr......", 1: ".....rrhhrr.....", 2: "....rrrrrrrr...." };
const SING_OPEN = ["......yyyy....nn", ".....yyyyyy...n.", ".....yyyeybb..n.", ".....yyyycy..nn.", ".....yyyyybb....", ...BODY];
const SING_SHUT = ["......yyyy...nnn", ".....yyyyyy..n.n", ".....yyyeyyb.n.n", ".....yyyycyb....", ".....yyyyyy.....", ...BODY];
const PECK = [
  "................", "kk..............", "kkk.............", ".kdddyyy........", "..dddddyyyy.....", "..ddkdddyyyyy...",
  "...dddkddyyyyy..", "....yyyyylyyeyy.", ".....yyyllyyycyb", "......ylll.yyybb", "......f..f....b.", ".....ff.ff......",
];
const DOZE = [
  "................", "................", ".....yyyyy......", "....yyyyyyy.....", "....yyyyeeyb....", "...yyyyyycybb...",
  "..ddddyyyyyl....", ".dddkdddyylll...", ".ddkdddyyylll...", "kkddddyyylll....", "kk.yyyyylll.....", "k...yyyyyy......",
];
const SNORE = swap(DOZE, { 0: "............nnnn", 1: "..............n.", 2: ".....yyyyy...n..", 3: "....yyyyyyy.nnnn" });
const WOBBLE = [
  "................", ".....yyyy.......", "....yyyyyy......", "....yyeyeybb....", "....yyyyycb.....", "...yyyyyyyl.....",
  "..ddddyyyll.....", ".dddkddyyll.....", "kddkddyylll.....", "kkddyyyylll.....", "k....f..f.......", "...ff..ff.......",
];
const FALLING = [
  "................", "................", ".........f..f...", "...k..yyllf.f...", "..kkddyylllll...", "...ddkdyyllll...",
  "...dddddyyyyy...", "....ddyyyyyyy...", ".....yyyyyeyyb..", "......yyyyycbb..", ".......yyyy.....", "................",
];
const FAINT = [
  "................", "................", "................", "................", "......f..f......", "......f..f......",
  ".....llllll.....", ".b.yyllllllldd..", "bbyyyyllllldddk.", ".yeeyyyllyyddkkk", ".ycyyyyyyyyydd.k", "..yyyyyyyyyy....",
];

export type Mood = "idle" | "sing" | "faint" | "helmet" | "peck" | "sleep";

/** The frames of each mood, in the order `canary.css` walks through. */
export const FRAMES: Record<Mood, string[][]> = {
  idle: [STAND, BLINK, LOOK],
  sing: [SING_OPEN, SING_SHUT],
  faint: [STAND, WOBBLE, FALLING, FAINT],
  helmet: [swap(STAND, HELMET), swap(BLINK, HELMET)],
  peck: [STAND, PECK],
  sleep: [DOZE, SNORE],
};

/** One path per color, its pixels joined into horizontal runs; the frames sit side by side. */
export function paths(frames: readonly string[][]): { color: string; d: string }[] {
  const runs = new Map<string, string>();
  frames.forEach((rows, f) =>
    rows.forEach((row, y) => {
      for (let x = 0; x < row.length; ) {
        let end = x + 1;
        while (end < row.length && row[end] === row[x]) end++;
        if (row[x] !== ".") runs.set(row[x], `${runs.get(row[x]) ?? ""}M${f * FRAME_W + x} ${y}h${end - x}v1h${x - end}z`);
        x = end;
      }
    }),
  );
  return [...runs].map(([letter, d]) => ({ color: COLORS[letter], d }));
}
