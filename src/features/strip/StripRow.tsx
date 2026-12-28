import type { ComponentProps } from "react";
import { useSharedPrivacy } from "../../lib/privacy";
import Canary from "../canary/Canary";
import { useSharedFocus } from "./sharedFocus";
import StripDetails from "./StripDetails";
import type StripGlance from "./StripGlance";
import { useBird } from "./StripNews";
import StripPill from "./StripPill";
import { useFit } from "./useGrow";

/** Every chosen item in a row, with a card for each one below. */
export default function StripRow({ cfg, snap, open, content, drag, onToggle, ...actions }: ComponentProps<typeof StripGlance>) {
  useFit(content, cfg.scale ?? 100);
  const bird = useBird(snap, useSharedFocus() !== null);
  const privacy = useSharedPrivacy();
  return (
    <>
      <StripPill items={cfg.items} snap={snap} look={cfg} open={open} onToggle={onToggle} drag={drag} lead={bird && <Canary mood={bird.mood} />} />
      {open && snap && <StripDetails cfg={cfg} snap={snap} bird={bird} privacy={privacy} {...actions} />}
    </>
  );
}
