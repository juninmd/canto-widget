import type { StripConfig } from "../../lib/api";
import { t } from "../../i18n";
import Canary from "../canary/Canary";
import type { Mood } from "../canary/sprites";
import { RowGroup, SwitchRow } from "./controls";

const MOODS: readonly Mood[] = ["idle", "sing", "faint", "helmet", "peck", "sleep"];

/** The switch and, with it on, what each mood means. */
export default function StripCanary({ cfg, set }: { cfg: StripConfig; set: (patch: Partial<StripConfig>) => void }) {
  const on = cfg.canary !== false;
  return (
    <RowGroup>
      <SwitchRow checked={on} onChange={(canary) => set({ canary })} label={t("settings.strip.canary")} hint={t("settings.strip.canaryHint")} />
      {on && (
        <ul className="grid grid-cols-3 gap-x-2 gap-y-2.5 px-3 py-2.5">
          {MOODS.map((mood) => (
            <li key={mood} className="flex flex-col items-center gap-1 text-center text-[11px] leading-tight text-muted">
              <Canary mood={mood} />
              {t(`settings.strip.canary.${mood}`)}
            </li>
          ))}
        </ul>
      )}
    </RowGroup>
  );
}
