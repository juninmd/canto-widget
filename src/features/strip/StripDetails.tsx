import { api, type StripConfig, type StripItem, type StripSnapshot } from "../../lib/api";
import { t } from "../../i18n";
import StripCard from "./StripCard";
import BirdCard from "./BirdCard";
import { BirdNews } from "./StripNews";
import type { Bird } from "./useBird";
import StripFooter from "./StripFooter";
import { useCompleteNext } from "./useCompleteNext";
import { lines } from "./stripLines";
import { levelOf, WIDE } from "./stripModel";

type Props = {
  cfg: StripConfig;
  snap: StripSnapshot;
  bird?: Bird | null;
  privacy?: boolean;
  onOpen: (item: StripItem) => void;
  onCustomize: () => void;
  onHide: () => void;
  now?: Date;
  /** Tallest the card may get; past it the items scroll. */
  maxHeight?: number;
};

/** Two columns of cards in the user's order; a click opens that item's tab in the widget. */
export default function StripDetails({ cfg, snap, bird, privacy = false, onOpen, onCustomize, onHide, now, maxHeight }: Props) {
  const { next, completing, complete } = useCompleteNext(snap);
  const one = cfg.columns === 1;
  const view = cfg.charts ? snap : { ...snap, history: null };
  return (
    <div style={{ maxHeight }} className={`flex ${one ? "w-[220px]" : "w-[340px]"} flex-col gap-2 rounded-2xl border border-edge bg-panel p-2 shadow-2xl`}>
      {bird && (
        <ul className="flex flex-col empty:hidden">
          <BirdNews bird={bird} privacy={privacy} onOpen={onOpen} />
          <BirdCard bird={bird} privacy={privacy} />
        </ul>
      )}
      {cfg.items.length > 0 ? (
        <div className={`grid min-h-0 auto-rows-max grid-flow-row-dense gap-1.5 overflow-y-auto ${one ? "grid-cols-1" : "grid-cols-2"}`}>
          {cfg.items.map((item) => (
            <StripCard
              key={item}
              item={item}
              lines={lines(item, view, now)}
              level={levelOf(item, snap)}
              wide={!one && WIDE.has(item)}
              privacy={privacy}
              onOpen={() => onOpen(item)}
              action={
                item === "tasks" && next ? (
                  <button
                    type="button"
                    data-nav
                    disabled={completing}
                    title={privacy ? undefined : next.title}
                    onClick={() => void complete()}
                    className="canto-hit shrink-0 self-center rounded-lg bg-accent px-3 py-1.5 text-xs font-semibold text-on-accent disabled:opacity-40"
                  >
                    {t("strip.completeTask")}
                  </button>
                ) : item === "event" && snap.event?.meet ? (
                  <button
                    type="button"
                    data-nav
                    onClick={() => void api.stripJoin()}
                    className="canto-hit shrink-0 self-center rounded-lg bg-accent px-3 py-1.5 text-xs font-semibold text-on-accent"
                  >
                    {t("strip.join")}
                  </button>
                ) : undefined
              }
            />
          ))}
        </div>
      ) : (
        <p className="px-2 py-1 text-xs text-muted">{t("strip.noItems")}</p>
      )}
      <StripFooter hint={t("strip.keys")} onCustomize={onCustomize} onHide={onHide} />
    </div>
  );
}
