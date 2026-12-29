import { t } from "../../i18n";
import { clock } from "../tasks/focus";
import { useSeconds } from "./sharedFocus";
import { shortTitle } from "./stripModel";
import type { Bird, Notice } from "./useBird";

const LINE_CHARS = 44;
/** Room for the day and the time a dropped text was given. */
const NOTICE_CHARS = 60;
const BLUR = "blur-sm select-none";

/** One phrase in the numbers' place: what just happened, or what the bird has to tell. */
export function BirdLine({ bird, privacy }: { bird: Bird; privacy: boolean }) {
  if (bird.notice) return <span role="status" className="font-semibold text-fg">{shortTitle(bird.notice.text, NOTICE_CHARS)}</span>;
  const { line } = bird;
  if (!line) return null;
  return (
    <>
      <span className={`font-semibold ${line.mood === "faint" || line.mood === "helmet" ? "text-danger" : "text-fg"} ${privacy && line.own === "all" ? BLUR : ""}`}>{shortTitle(line.text, LINE_CHARS)}</span>
      {line.aside && <span className={`text-muted ${privacy && line.own ? BLUR : ""}`}>{shortTitle(line.aside, 28)}</span>}
    </>
  );
}

export function NoticeUndo({ notice, className }: { notice: Notice; className: string }) {
  if (!notice.undo) return null;
  return (
    <button type="button" data-nav onClick={notice.undo} className={className}>
      {t("strip.tip.undo")}
    </button>
  );
}

/** The countdown of the pause, re-rendered on its own so the pill around it doesn't tick. */
export function PauseClock({ until }: { until: number }) {
  const now = useSeconds(true);
  return <span className="tnum">{clock(Math.ceil((until - now) / 1000))}</span>;
}
