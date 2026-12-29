import { api, type StripItem } from "../../lib/api";
import { t } from "../../i18n";
import { fallKey, type News } from "../canary/mood";
import type { Bird } from "./useBird";

const shortRepo = (path: string) => path.slice(path.lastIndexOf("/") + 1);

export function said(n: News): { title: string; detail?: string } {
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

const DOT = { sleep: "bg-edge", sing: "bg-ok", faint: "bg-danger", helmet: "bg-danger", peck: "bg-warn" };
const Dot = ({ mood }: { mood: keyof typeof DOT }) => (
  <span className="grid w-9 shrink-0 place-items-center">
    <span aria-hidden className={`h-2 w-2 rounded-full ${DOT[mood]}`} />
  </span>
);

/** Why the bird looks the way it does, each reason a click away from its place. */
export function BirdNews({ bird, privacy, onOpen }: { bird: Bird; privacy: boolean; onOpen: (item: StripItem) => void }) {
  if (bird.news.length === 0) {
    return bird.mood === "sleep" && !bird.tip ? (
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
