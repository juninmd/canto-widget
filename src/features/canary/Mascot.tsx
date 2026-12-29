import type { ReactNode } from "react";
import { t, type MessageKey } from "../../i18n";
import Canary from "./Canary";
import { useMascot } from "./helper";
import type { Mood } from "./sprites";

/** The bird on a screen of the app, with one phrase beside it. */
export default function Mascot({ mood, says, className = "" }: { mood: Mood; says: MessageKey; className?: string }) {
  const name = useMascot();
  if (!name) return null;
  return (
    <span className={`flex items-center gap-2.5 text-xs text-muted ${className}`}>
      <Canary mood={mood} scale={3} />
      {t(says, { name })}
    </span>
  );
}

/** The bird in an icon's place, or the icon with the bird switched off. */
export function MascotIcon({ mood, children }: { mood: Mood; children: ReactNode }) {
  return useMascot() ? <Canary mood={mood} scale={3} /> : children;
}
