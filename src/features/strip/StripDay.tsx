import type { ReactNode } from "react";
import { api, type StripCode, type StripItem, type StripSnapshot } from "../../lib/api";
import { t } from "../../i18n";
import { clock as timer } from "../tasks/focus";
import FocusRing from "./FocusRing";
import { AgentsDay } from "./StripAgents";
import { CodeValue, CopyCode } from "./StripCode";
import { MusicControls, MusicTitle } from "./StripMusic";
import { OpenShot, ShotThumb } from "./StripShot";
import BirdCard from "./BirdCard";
import { BirdNews } from "./StripNews";
import type { Bird } from "./useBird";
import StripFooter from "./StripFooter";
import { ICONS } from "./stripIcons";
import { clock, levelOf, pillText } from "./stripModel";
import { joinable, restOfDay } from "./pillView";
import { focusSecs, type SharedFocus } from "./sharedFocus";
import { useCompleteNext } from "./useCompleteNext";

type Props = {
  items: StripItem[];
  snap: StripSnapshot;
  focus: SharedFocus | null;
  bird: Bird | null;
  now: number;
  code: { code: StripCode; privacy: boolean; copied: boolean; onCopy: () => void } | null;
  privacy: boolean;
  onOpen: (item: StripItem) => void;
  onAgents: () => void;
  onCustomize: () => void;
  onHide: () => void;
  /** Tallest it may get; past it what is left of the day scrolls. */
  maxHeight?: number;
};

/** Said in full above, or the clock in the header: no need to repeat them as numbers. */
const SAID: ReadonlySet<StripItem> = new Set(["clock", "event", "tasks", "reviews"]);
const ACTION = "canto-hit shrink-0 rounded-lg px-2.5 py-1 text-[11px] font-semibold disabled:opacity-40";

function Row({ lead, title, sub, end, privacy = false, ownSub = false, onOpen, action }: { lead: ReactNode; title: string; sub?: string; end?: ReactNode; privacy?: boolean; ownSub?: boolean; onOpen: () => void; action?: ReactNode }) {
  const mask = privacy ? "blur-sm select-none" : "";
  return (
    <li className="flex items-center gap-2 rounded-lg px-2 hover:bg-fg/5">
      <button type="button" data-nav onClick={onOpen} className="flex min-h-[30px] min-w-0 flex-1 items-center gap-2 text-left text-xs">
        <span className="tnum grid w-9 shrink-0 place-items-center text-muted">{lead}</span>
        <span className={`min-w-0 flex-1 truncate text-fg ${mask}`}>{title}</span>
        {sub && <span className={`max-w-[90px] shrink-0 truncate text-[11px] text-muted ${ownSub ? mask : ""}`}>{sub}</span>}
        {end}
      </button>
      {action}
    </li>
  );
}

/** What the pill grows into: the task in focus, what is left of the agenda, the next task and the reviews waiting. */
export default function StripDay({ items, snap, focus, bird, now, code, privacy, onOpen, onAgents, onCustomize, onHide, maxHeight }: Props) {
  const { next, completing, complete } = useCompleteNext(snap);
  const agenda = snap.agenda ?? [];
  const events = restOfDay(agenda, new Date(now));
  const offered = bird?.tip?.mood === "letter" ? bird.tip.pick.id : null;
  const task = next && next.title !== focus?.title && next.id !== offered ? next : null;
  const extras = items.filter((i) => !SAID.has(i) && pillText(i, snap) !== null);
  const empty = !bird?.tip && !code && !snap.shot && !focus && events.length === 0 && !task && snap.tasks <= 1 && snap.reviews === 0;
  return (
    <div style={{ maxHeight }} className="flex w-[340px] flex-col gap-1 p-1.5">
      {empty && <p className="px-2 py-1.5 text-xs text-muted">{t("strip.freeDay")}</p>}
      <ul className="flex min-h-0 flex-col overflow-y-auto [&>*]:shrink-0">
        {code && (
          <li className="flex items-center gap-2 rounded-lg px-2 py-1 text-xs">
            <span className="grid w-9 shrink-0 place-items-center">
              <span aria-hidden className="h-2 w-2 rounded-full bg-accent" />
            </span>
            <CodeValue code={code.code} privacy={code.privacy} />
            <span className="min-w-0 flex-1 truncate text-muted">{code.code.from}</span>
            <CopyCode code={code.code} copied={code.copied} onCopy={code.onCopy} className={`${ACTION} bg-accent text-on-accent`} />
          </li>
        )}
        {snap.shot && (
          <li className="flex items-center gap-2 rounded-lg px-2 py-1 text-xs">
            <ShotThumb shot={snap.shot} privacy={privacy} />
            <span className="min-w-0 flex-1 truncate text-fg">{t("strip.shot")}</span>
            <OpenShot className={`${ACTION} bg-accent text-on-accent`} />
          </li>
        )}
        {bird && <BirdNews bird={bird} privacy={privacy} onOpen={onOpen} />}
        {bird && <BirdCard bird={bird} privacy={privacy} />}
        {focus && (
          <Row
            lead={<FocusRing focus={focus} secs={focusSecs(focus, now)} />}
            title={focus.title}
            privacy={privacy}
            end={<span className="tnum shrink-0 font-semibold text-fg">{timer(focusSecs(focus, now))}</span>}
            onOpen={() => onOpen("tasks")}
          />
        )}
        {events.map((e) => (
          <Row
            key={`${e.start_ms}${e.title}`}
            lead={e.start_ms <= now ? t("strip.now") : clock(new Date(e.start_ms))}
            title={e.title}
            sub={e.place}
            privacy={privacy}
            ownSub
            onOpen={() => onOpen("event")}
            action={
              joinable(e, agenda) && (
                <button type="button" data-nav onClick={() => void api.stripJoin()} className={`${ACTION} bg-accent text-on-accent`}>
                  {t("strip.join")}
                </button>
              )
            }
          />
        ))}
        {task && (
          <Row
            lead={ICONS.tasks}
            title={task.title}
            sub={snap.tasks > 1 ? `+${snap.tasks - 1}` : undefined}
            privacy={privacy}
            onOpen={() => onOpen("tasks")}
            action={
              <button type="button" data-nav disabled={completing} onClick={() => void complete()} className={`${ACTION} border border-line text-muted hover:text-fg`}>
                {t("strip.completeTask")}
              </button>
            }
          />
        )}
        {/* The first open task is the one in focus, already above: only how many there are is left to say. */}
        {!task && snap.tasks > 1 && <Row lead={ICONS.tasks} title={t("strip.item.tasks")} end={<span className="tnum shrink-0 font-semibold text-fg">{snap.tasks}</span>} onOpen={() => onOpen("tasks")} />}
        {snap.reviews > 0 && <Row lead={ICONS.reviews} title={t("strip.item.reviews")} end={<span className="tnum shrink-0 font-semibold text-warn">{snap.reviews}</span>} onOpen={() => onOpen("reviews")} />}
        {snap.music && (
          <li className="flex items-center gap-2 rounded-lg px-2 py-0.5 text-xs">
            <MusicTitle track={snap.music} privacy={privacy} wide />
            <MusicControls track={snap.music} />
          </li>
        )}
      </ul>
      {snap.agents && <AgentsDay view={snap.agents} privacy={privacy} onOpen={onAgents} />}
      {extras.length > 0 && (
        <div className="flex flex-wrap gap-x-1 border-t border-edge pt-1">
          {extras.map((i) => (
            <button
              key={i}
              type="button"
              data-nav
              aria-label={`${t(`strip.item.${i}`)}: ${pillText(i, snap)}`}
              title={t(`strip.item.${i}`)}
              onClick={() => onOpen(i)}
              className="tnum flex min-h-[24px] items-center gap-1 rounded-md px-1.5 text-[11px] text-muted hover:bg-fg/5 hover:text-fg"
            >
              {ICONS[i]}
              <span className={{ "": "", warn: "text-warn", danger: "text-danger" }[levelOf(i, snap)]}>{pillText(i, snap)}</span>
            </button>
          ))}
        </div>
      )}
      <StripFooter onCustomize={onCustomize} onHide={onHide} />
    </div>
  );
}
