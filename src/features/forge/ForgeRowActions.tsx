import type { ForgeItem } from "../../lib/api";
import type { SnoozeKind } from "./reviewRadar";
import { t } from "../../i18n";
import { StarGlyph } from "./ForgeIcons";
import type { Forge } from "./forge";
import PrQuickActions from "./PrQuickActions";

const ACTION = "canto-hit rounded-md px-1.5 text-xs text-muted hover:bg-hover hover:text-fg active:bg-active";

type Props = {
  item: ForgeItem;
  forge: Forge;
  grid: boolean;
  pinned: boolean;
  onPin?: () => void;
  onPeek?: () => void;
  onSnooze?: (kind: SnoozeKind) => void;
  watching: boolean;
  canWatch: boolean;
  onToggleWatch: () => void;
  canCheck: boolean;
  onCheck: () => void;
};

/** The "⋯" of a PR card, alone in the card's bottom corner. */
export function CardQuickActions({ item, forge }: { item: ForgeItem; forge: Forge }) {
  if (!item.is_pr) return null;
  return (
    <div className="absolute bottom-1.5 right-1.5 rounded-md border border-edge bg-panel p-0.5 opacity-0 transition-opacity group-focus-within:opacity-100 group-hover:opacity-100 motion-reduce:transition-none">
      <PrQuickActions item={item} forge={forge} />
    </div>
  );
}

/** Row actions that stay in the tab order while hidden; hover or focus-within reveals them. */
export default function ForgeRowActions(p: Props) {
  const { item } = p;
  // On a card the quick menu sits in its own corner: in the wrapped bar it made the bar tall enough to cover the card's text.
  const quick = item.is_pr && !p.grid;
  if (!(p.onSnooze || p.canCheck || p.onPeek || p.canWatch || p.onPin || quick)) return null;
  return (
    <div className={`absolute top-1.5 flex items-center gap-0.5 rounded-md border border-edge bg-panel p-0.5 opacity-0 transition-opacity group-focus-within:opacity-100 group-hover:opacity-100 motion-reduce:transition-none ${p.grid ? "inset-x-1.5 flex-wrap justify-end" : "right-7 whitespace-nowrap"}`}>
      {p.onPeek && (
        <button type="button" onClick={p.onPeek} aria-label={t("forge.peek.openOf", { title: item.title })} className={ACTION}>
          {t("forge.peek.open")}
        </button>
      )}
      {p.onPin && (
        <button type="button" aria-pressed={p.pinned} onClick={p.onPin} aria-label={t(p.pinned ? "forge.pin.offOf" : "forge.pin.onOf", { title: item.title })} className={`${ACTION} ${p.pinned ? "text-warn" : ""}`}>
          <StarGlyph filled={p.pinned} />
        </button>
      )}
      {p.canWatch && (
        <button
          type="button"
          aria-pressed={p.watching}
          onClick={p.onToggleWatch}
          aria-label={t(p.watching ? "forge.watch.offOf" : "forge.watch.onOf", { title: item.title })}
          className={ACTION}
        >
          {t(p.watching ? "forge.watch.off" : "forge.watch.on")}
        </button>
      )}
      {p.onSnooze && (
        <>
          <button type="button" onClick={() => p.onSnooze!("h4")} aria-label={t("forge.snoozeOf", { title: item.title })} className={ACTION}>
            {t("forge.snooze")}
          </button>
          {(["h1", "tomorrow", "week"] as const).map((kind) => (
            <button key={kind} type="button" onClick={() => p.onSnooze!(kind)} aria-label={t(`forge.snoozeOf.${kind}`, { title: item.title })} className={ACTION}>
              {t(`forge.snooze.${kind}`)}
            </button>
          ))}
        </>
      )}
      {p.canCheck && (
        <button type="button" onClick={p.onCheck} className={ACTION}>
          {t("forge.checks.show")}
        </button>
      )}
      {quick && <PrQuickActions item={item} forge={p.forge} />}
    </div>
  );
}
