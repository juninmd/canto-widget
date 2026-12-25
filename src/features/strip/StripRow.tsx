import type { ComponentProps } from "react";
import StripDetails from "./StripDetails";
import type StripGlance from "./StripGlance";
import StripPill from "./StripPill";
import { useFit } from "./useGrow";

/** Every chosen item in a row, with a card for each one below. */
export default function StripRow({ cfg, snap, open, content, drag, onToggle, ...actions }: ComponentProps<typeof StripGlance>) {
  useFit(content, cfg.scale ?? 100);
  return (
    <>
      <StripPill items={cfg.items} snap={snap} look={cfg} open={open} onToggle={onToggle} drag={drag} />
      {open && snap && <StripDetails cfg={cfg} snap={snap} {...actions} />}
    </>
  );
}
