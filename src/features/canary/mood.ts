import type { StripBroken, StripCanary } from "../../lib/api";
import type { Mood } from "./sprites";

/** Something the bird has to tell, and the mood it tells it with. */
export type News =
  | { mood: "faint"; broken: StripBroken }
  | { mood: "helmet"; down: number }
  | { mood: "sing"; passed: string }
  | { mood: "peck"; count: number; hours: number };

/** One commit is one fall, however many of its jobs fail. */
export const fallKey = (b: StripBroken) => `${b.repo}@${b.sha}`;

/** The most pressing first; a break the user already went to look at comes last and no longer sets the mood. */
export function newsOf(c: StripCanary, seen: ReadonlySet<string>): News[] {
  const falls = c.broken.map((broken) => ({ mood: "faint", broken }) as const);
  return [
    ...falls.filter((f) => !seen.has(fallKey(f.broken))),
    ...(c.down > 0 ? [{ mood: "helmet", down: c.down } as const] : []),
    ...(c.passed ? [{ mood: "sing", passed: c.passed } as const] : []),
    ...(c.stalled > 0 ? [{ mood: "peck", count: c.stalled, hours: c.stalled_hours } as const] : []),
    ...falls.filter((f) => seen.has(fallKey(f.broken))),
  ];
}

export function moodOf(c: StripCanary, sleeping: boolean, seen: ReadonlySet<string>): Mood {
  if (sleeping) return "sleep";
  const [first] = newsOf(c, seen);
  return !first || (first.mood === "faint" && seen.has(fallKey(first.broken))) ? "idle" : first.mood;
}
