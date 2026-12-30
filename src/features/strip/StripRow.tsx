import type { ComponentProps } from "react";
import { useSharedPrivacy } from "../../lib/privacy";
import Canary from "../canary/Canary";
import { BirdLine, NoticeUndo } from "./BirdLine";
import StripDetails from "./StripDetails";
import type StripGlance from "./StripGlance";
import StripPill from "./StripPill";
import { maxSize, useScreenRoom } from "../../lib/screenRoom";
import { useFit } from "./useGrow";

/** The pill, the space under it and the padding around both. */
const ABOVE = 56;
const ROW_MARGIN = 8;

/** Every chosen item in a row, with a card for each one below. */
export default function StripRow({ cfg, snap, bird, open, content, drag, alerts, onToggle, ...actions }: ComponentProps<typeof StripGlance>) {
  useFit(content, cfg.scale ?? 100);
  const privacy = useSharedPrivacy();
  const screen = useScreenRoom();
  const { scale = 100, gap = 0 } = cfg;
  const lead = bird && (
    <>
      <Canary mood={bird.mood} />
      {!open && (bird.notice || bird.line) && <BirdLine bird={bird} privacy={privacy} />}
    </>
  );
  return (
    <>
      <div style={{ maxWidth: maxSize(screen.width, ROW_MARGIN, scale) }} className="flex w-max items-center">
        <StripPill items={cfg.items} snap={snap} look={cfg} privacy={privacy} open={open} onToggle={onToggle} drag={drag} lead={alerts.headline ?? lead} />
        {!open && bird?.notice && <NoticeUndo notice={bird.notice} className="canto-hit ml-1 rounded-full bg-accent px-2.5 py-0.5 text-[11px] font-semibold text-on-accent" />}
        {alerts.chip}
      </div>
      {open && alerts.panel && <div className="rounded-2xl border border-edge bg-panel shadow-lg">{alerts.panel}</div>}
      {open && snap && !alerts.panel && <StripDetails cfg={cfg} snap={snap} bird={bird} privacy={privacy} maxHeight={maxSize(screen.height, ABOVE + gap, scale)} {...actions} />}
    </>
  );
}
