import { useState } from "react";
import { api, type StripItem, type StripSnapshot } from "../../lib/api";
import { t } from "../../i18n";
import { fallKey, moodOf, newsOf, type News } from "../canary/mood";
import type { Mood } from "../canary/sprites";

/** More than this and the bird would crowd the day out. */
const NEWS_MAX = 3;

export type Bird = { mood: Mood; news: News[]; look: (n: News) => void };

/** The bird of this snapshot, or `null` with it switched off. What was looked at is forgotten with the window. */
export function useBird(snap: StripSnapshot | null, focused: boolean): Bird | null {
  const [seen, setSeen] = useState<ReadonlySet<string>>(new Set());
  const canary = snap?.canary;
  if (!canary) return null;
  const look = (n: News) => {
    if (n.mood === "faint") setSeen((s) => new Set(s).add(fallKey(n.broken)));
  };
  return { mood: moodOf(canary, canary.quiet || focused, seen), news: newsOf(canary, seen).slice(0, NEWS_MAX), look };
}

const shortRepo = (path: string) => path.slice(path.lastIndexOf("/") + 1);

function said(n: News): { title: string; detail?: string } {
  switch (n.mood) {
    case "faint":
      return { title: t("strip.canary.faint"), detail: `${shortRepo(n.broken.repo)} · ${n.broken.job}` };
    case "helmet":
      return { title: t("strip.canary.helmet", { n: String(n.down) }) };
    case "sing":
      return { title: t("strip.canary.sing"), detail: shortRepo(n.passed) };
    case "peck":
      return { title: t("strip.canary.peck", { n: String(n.count), h: String(n.hours) }) };
  }
}

const DOT: Record<Mood, string> = { idle: "bg-edge", sleep: "bg-edge", sing: "bg-ok", faint: "bg-danger", helmet: "bg-danger", peck: "bg-warn" };
const Dot = ({ mood }: { mood: Mood }) => (
  <span className="grid w-9 shrink-0 place-items-center">
    <span aria-hidden className={`h-2 w-2 rounded-full ${DOT[mood]}`} />
  </span>
);

/** Why the bird looks the way it does, each reason a click away from its place. */
export function BirdNews({ bird, privacy, onOpen }: { bird: Bird; privacy: boolean; onOpen: (item: StripItem) => void }) {
  if (bird.news.length === 0) {
    return bird.mood === "sleep" ? (
      <li className="flex min-h-[30px] items-center gap-2 px-2 text-xs text-muted">
        <Dot mood="sleep" />
        {t("strip.canary.sleep")}
      </li>
    ) : null;
  }
  const open = (n: News) => {
    bird.look(n);
    if (n.mood === "faint" && n.broken.url) void api.openLink(n.broken.url).catch(() => {});
    else onOpen(n.mood === "helmet" ? "health" : "reviews");
  };
  return bird.news.map((n) => {
    const { title, detail } = said(n);
    return (
      <li key={n.mood === "faint" ? fallKey(n.broken) : n.mood} className="rounded-lg px-2 hover:bg-fg/5">
        <button type="button" data-nav onClick={() => open(n)} className="flex min-h-[30px] w-full min-w-0 items-center gap-2 text-left text-xs">
          <Dot mood={n.mood} />
          <span className={`shrink-0 ${n.mood === "faint" ? "font-semibold text-danger" : "text-fg"}`}>{title}</span>
          {detail && <span className={`min-w-0 flex-1 truncate text-[11px] text-muted ${privacy ? "blur-sm select-none" : ""}`}>{detail}</span>}
        </button>
      </li>
    );
  });
}
