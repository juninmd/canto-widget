import type { ComponentProps } from "react";
import { useSharedPrivacy } from "../../lib/privacy";
import Canary from "../canary/Canary";
import { useSharedFocus } from "./sharedFocus";
import StripDetails from "./StripDetails";
import type StripGlance from "./StripGlance";
import { useBird } from "./StripNews";
import StripPill from "./StripPill";
import { maxSize, useScreenRoom } from "../../lib/screenRoom";
import { useFit } from "./useGrow";

/** The pill, the space under it and the padding around both. */
const ABOVE = 56;
const ROW_MARGIN = 8;

/** Every chosen item in a row, with a card for each one below. */
export default function StripRow({ cfg, snap, open, content, drag, alerts, onToggle, ...actions }: ComponentProps<typeof StripGlance>) {
  useFit(content, cfg.scale ?? 100);
  const bird = useBird(snap, useSharedFocus() !== null);
  const privacy = useSharedPrivacy();
  const screen = useScreenRoom();
  const { scale = 100, gap = 0 } = cfg;
  return (
    <>
      <div style={{ maxWidth: maxSize(screen.width, ROW_MARGIN, scale) }} className="flex w-max items-center">
        <StripPill items={cfg.items} snap={snap} look={cfg} open={open} onToggle={onToggle} drag={drag} lead={alerts.headline ?? (bird && <Canary mood={bird.mood} />)} />
        {alerts.chip}
      </div>
      {open && alerts.panel && <div className="rounded-2xl border border-edge bg-panel shadow-lg">{alerts.panel}</div>}
      {open && snap && !alerts.panel && <StripDetails cfg={cfg} snap={snap} bird={bird} privacy={privacy} maxHeight={maxSize(screen.height, ABOVE + gap, scale)} {...actions} />}
    </>
  );
}
