import { direction, signedPercent } from "./market";

/** The day's variation as a tinted pill with its arrow; up and down keep their colors whatever the skin's accent, and no move is neutral. */
export default function MarketDelta({ change, label }: { change: number; label?: string }) {
  const dir = direction(change);
  return (
    <span
      data-market-delta={dir > 0 ? "up" : dir < 0 ? "down" : "flat"}
      className={`inline-flex shrink-0 items-center gap-0.5 rounded-full px-1.5 py-0.5 text-[10px] font-semibold tabular-nums ${
        dir > 0 ? "bg-ok/15 text-ok" : dir < 0 ? "bg-danger/15 text-danger" : "bg-edge text-muted"
      }`}
    >
      {dir !== 0 && <span aria-hidden="true">{dir > 0 ? "▲" : "▼"}</span>}
      {label ?? `${signedPercent(change)}%`}
    </span>
  );
}
