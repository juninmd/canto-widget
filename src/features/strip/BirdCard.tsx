import { t } from "../../i18n";
import { sayTip } from "../canary/tips";
import { NoticeUndo, PauseClock } from "./BirdLine";
import type { Bird } from "./useBird";

const BUTTON = "canto-hit rounded-lg px-2.5 py-1 text-[11px] font-semibold";
const MAIN = `${BUTTON} bg-accent text-on-accent`;
const PLAIN = `${BUTTON} border border-line text-muted hover:text-fg`;

type Action = { label: string; run: () => void };

function actionsOf({ tip, act }: Bird): Action[] {
  switch (tip?.mood) {
    case "letter":
      return [
        { label: t("strip.tip.focus"), run: act.focus },
        ...(act.other ? [{ label: t("strip.tip.other"), run: act.other }] : []),
        { label: t("strip.completeTask"), run: act.complete },
      ];
    case "pause":
      return [{ label: t("strip.tip.rest"), run: act.pause }, { label: t("strip.tip.notNow"), run: act.dismiss }];
    case "rain":
      return [{ label: t("strip.tip.weather"), run: () => act.open("weather") }, { label: t("strip.tip.ok"), run: act.dismiss }];
    case "party":
      return [{ label: t("strip.tip.contacts"), run: () => act.open("contacts") }, { label: t("strip.tip.ok"), run: act.dismiss }];
    case "wave":
      return tip.open.length
        ? [{ label: t("strip.tip.tomorrow", { n: tip.open.length }), run: act.tomorrow }, { label: t("strip.tip.leave"), run: act.dismiss }]
        : [{ label: t("strip.tip.ok"), run: act.dismiss }];
    default:
      return [];
  }
}

/** What the bird has to say, in full, with an answer a click away. */
export default function BirdCard({ bird, privacy }: { bird: Bird; privacy: boolean }) {
  const { tip, notice, pauseUntil, name, act } = bird;
  if (notice) {
    return (
      <li className="flex min-h-[34px] items-center justify-between gap-2 px-2 text-xs text-fg">
        <span role="status" className="min-w-0 flex-1 truncate">{notice.text}</span>
        <NoticeUndo notice={notice} className={MAIN} />
      </li>
    );
  }
  if (pauseUntil !== null) {
    return (
      <li className="flex min-h-[34px] items-center justify-between gap-2 px-2 text-xs">
        <span className="font-semibold text-fg">
          {t("strip.tip.resting")} <PauseClock until={pauseUntil} />
        </span>
        <button type="button" data-nav onClick={act.back} className={PLAIN}>
          {t("strip.tip.back")}
        </button>
      </li>
    );
  }
  if (!tip) return null;
  const { title, detail } = sayTip(tip, Date.now());
  const own = privacy ? "blur-sm select-none" : "";
  return (
    <li data-bird-tip={tip.mood} className="flex flex-col gap-1.5 px-2 pb-2 pt-1 text-xs">
      {tip.mood === "letter" && <span className="text-[11px] text-muted">{t("strip.tip.suggests", { name })}</span>}
      <span className={`text-[13px] font-semibold leading-snug text-fg ${tip.mood === "pause" || tip.mood === "wave" ? "" : own}`}>{title}</span>
      <span className={`leading-snug text-muted ${tip.mood === "pause" || tip.mood === "letter" ? "" : own}`}>{detail}</span>
      <span className="flex flex-wrap gap-1.5 pt-0.5">
        {actionsOf(bird).map(({ label, run }, i) => (
          <button key={label} type="button" data-nav onClick={run} className={i === 0 ? MAIN : PLAIN}>
            {label}
          </button>
        ))}
      </span>
    </li>
  );
}
