import { useRef, type ReactNode, type RefObject } from "react";
import Canary from "../canary/Canary";
import { api, type StripConfig, type StripItem, type StripSnapshot } from "../../lib/api";
import { LOCALE, t } from "../../i18n";
import { clock as timer } from "../tasks/focus";
import { useSharedPrivacy } from "../../lib/privacy";
import FocusRing from "./FocusRing";
import { AgentsCalm, AgentsNotice } from "./StripAgents";
import { CodeValue, CopyCode, useCode } from "./StripCode";
import { MusicControls, MusicTitle } from "./StripMusic";
import { OpenShot, ShotThumb } from "./StripShot";
import StripDay from "./StripDay";
import type { Bird } from "./useBird";
import { BirdLine, NoticeUndo } from "./BirdLine";
import { PillItems, pillSize, SURFACE, type PillDrag } from "./StripPill";
import { calmItems } from "./pillView";
import { PillQueueChip, usePillQueue } from "./PillQueue";
import { focusSecs, useSeconds, type SharedFocus } from "./sharedFocus";
import { clock, inLabel, shortTitle } from "./stripModel";
import { maxSize, useScreenRoom } from "../../lib/screenRoom";
import { useGrow } from "./useGrow";

/** The line at the top and the padding around it all. */
const ABOVE = 48;
const ACTION = "canto-hit mr-1 rounded-full bg-accent px-2.5 py-0.5 text-[11px] font-semibold text-on-accent";

/** The pending alerts, when the pill stands in for the pop-up; all empty otherwise. */
export type PillAlertParts = {
  /** What just arrived, for a few seconds. */
  headline?: ReactNode;
  /** How many wait. */
  chip?: ReactNode;
  /** The list and the details, in the day's place. */
  panel?: ReactNode;
};

type Props = {
  cfg: StripConfig;
  snap: StripSnapshot | null;
  open: boolean;
  bird: Bird | null;
  focus: SharedFocus | null;
  content: RefObject<HTMLDivElement | null>;
  drag: PillDrag;
  alerts: PillAlertParts;
  onToggle: () => void;
  onOpen: (item: StripItem) => void;
  /** The Agentes tab, which takes what the pill was saying as read. */
  onAgents: () => void;
  onCustomize: () => void;
  onHide: () => void;
};

/** One surface that shows a single thing and grows into the day, instead of a pill with a card hanging from it. */
export default function StripGlance({ cfg, snap: read, bird, focus, open, content, drag, alerts, onToggle, ...actions }: Props) {
  const shell = useRef<HTMLDivElement>(null);
  const inner = useRef<HTMLDivElement>(null);
  useGrow(content, shell, inner, cfg.scale ?? 100);
  const screen = useScreenRoom();
  const privacy = useSharedPrivacy();
  const mask = privacy ? "blur-sm select-none" : "";
  const { snap, copied, copy } = useCode(read);
  const now = useSeconds(open || focus !== null);
  const { view, index, total, next, reset } = usePillQueue(snap, focus, now, bird?.line?.key);
  const said = alerts.headline ? null : bird?.notice;
  const busy = open || !!alerts.headline || !!said;
  const bottom = cfg.edge === "bottom";
  const minutes = view.kind === "meeting" ? Math.ceil((view.event.start_ms - now) / 60_000) : 0;
  return (
    <div
      ref={shell}
      data-pill-view={open ? (alerts.panel ? "alerts" : "day") : alerts.headline ? "alert" : view.kind}
      className={`flex justify-center overflow-hidden rounded-[18px] border ${open ? "bg-panel shadow-lg" : SURFACE[cfg.surface ?? "solid"]} ${bottom ? "items-end" : "items-start"} ${open ? "border-accent" : "border-edge"}`}
    >
      <div ref={inner} className={`flex w-max shrink-0 flex-col ${bottom ? "flex-col-reverse" : ""}`}>
        <div className="flex items-center">
          {!busy && view.kind === "shot" && (
            <span className="ml-2.5 -mr-1.5 flex">
              <ShotThumb shot={view.shot} privacy={privacy} />
            </span>
          )}
          <button
            type="button"
            onClick={() => {
              reset();
              onToggle();
            }}
            {...drag}
            aria-expanded={open}
            aria-label={t("strip.aria")}
            className={`canto-hit flex flex-1 items-center whitespace-nowrap rounded-[17px] font-medium ${pillSize(cfg)}`}
          >
            {bird && <Canary mood={bird.mood} />}
            {open ? (
              <>
                <span className="flex-1 text-left text-muted first-letter:uppercase">{new Date(now).toLocaleDateString(LOCALE, { weekday: "long", day: "numeric", month: "long" })}</span>
                <span className="tnum font-semibold text-fg">{clock(new Date(now))}</span>
              </>
            ) : alerts.headline ? (
              alerts.headline
            ) : bird && (said || view.kind === "bird") ? (
              <BirdLine bird={bird} privacy={privacy} />
            ) : view.kind === "code" ? (
              <>
                <span aria-hidden className="h-2 w-2 shrink-0 rounded-full bg-accent" />
                <CodeValue code={view.code} privacy={privacy} />
                <span className="text-muted">{shortTitle(view.code.from, 24)}</span>
              </>
            ) : view.kind === "shot" ? (
              <span className="font-semibold text-fg">{t("strip.shot")}</span>
            ) : view.kind === "meeting" ? (
              <>
                <span aria-hidden className={`h-2 w-2 shrink-0 rounded-full ${minutes <= 5 ? "bg-danger" : "bg-warn"}`} />
                <span className={`font-semibold text-fg ${mask}`}>{shortTitle(view.event.title, 30)}</span>
                <span className="tnum text-muted">{inLabel(minutes)}</span>
              </>
            ) : view.kind === "agent" ? (
              <AgentsNotice notice={view.notice} privacy={privacy} />
            ) : view.kind === "focus" ? (
              <>
                <FocusRing focus={view.focus} secs={focusSecs(view.focus, now)} />
                <span className="tnum font-semibold text-fg">{timer(focusSecs(view.focus, now))}</span>
                <span className={`text-muted ${mask}`}>{shortTitle(view.focus.title, 30)}</span>
              </>
            ) : view.kind === "music" ? (
              <MusicTitle track={view.track} privacy={privacy} />
            ) : (
              <>
                <PillItems items={calmItems(cfg.items, snap)} snap={snap} look={cfg} privacy={privacy} />
                <AgentsCalm view={snap?.agents} />
              </>
            )}
          </button>
          {!busy && view.kind === "code" && <CopyCode code={view.code} copied={copied} onCopy={copy} className={ACTION} />}
          {!busy && view.kind === "shot" && <OpenShot className={ACTION} />}
          {!busy && view.kind === "music" && <MusicControls track={view.track} className="mr-1" />}
          {!busy && view.kind === "agent" && (
            <button type="button" data-nav onClick={actions.onAgents} className={ACTION}>
              {t("strip.agents.see")}
            </button>
          )}
          {!busy && view.kind === "meeting" && view.joinable && (
            <button type="button" data-nav onClick={() => void api.stripJoin()} className={ACTION}>
              {t("strip.join")}
            </button>
          )}
          {!open && said && <NoticeUndo notice={said} className={ACTION} />}
          {!busy && <PillQueueChip index={index} total={total} onNext={next} />}
          {alerts.chip}
        </div>
        {open && alerts.panel}
        {open && snap && !alerts.panel && <StripDay items={cfg.items} snap={snap} focus={focus} bird={bird} now={now} code={view.kind === "code" ? { code: view.code, privacy, copied, onCopy: copy } : null} privacy={privacy} maxHeight={maxSize(screen.height, ABOVE + (cfg.gap ?? 0), cfg.scale)} {...actions} />}
      </div>
    </div>
  );
}
