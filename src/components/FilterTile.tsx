import type { ReactNode } from "react";
import RollingCount from "./RollingCount";

const VALUE_TONE = { default: "text-fg", ok: "text-ok", warn: "text-warn", danger: "text-danger" };

/** A compact number tile that doubles as a filter, like the summary cards of the other tabs. */
export function FilterTile({
  active,
  onClick,
  value,
  label,
  ariaLabel,
  tone = "default",
}: {
  active: boolean;
  onClick: () => void;
  value: ReactNode;
  label: string;
  ariaLabel?: string;
  tone?: keyof typeof VALUE_TONE;
}) {
  return (
    <button
      type="button"
      aria-pressed={active}
      aria-label={ariaLabel}
      onClick={onClick}
      className={`flex min-w-0 flex-col items-start gap-0.5 rounded-xl border px-2.5 py-1.5 text-left transition-colors ${
        active
          ? "border-accent/70 bg-accent/12"
          : "border-edge bg-ink/40 hover:border-line/70 hover:bg-hover/50"
      }`}
    >
      <span className={`font-mono text-[14px] font-semibold leading-tight tabular-nums ${VALUE_TONE[tone]}`}>{typeof value === "number" ? <RollingCount value={value} /> : value}</span>
      <span className={`max-w-full truncate text-[9.5px] font-semibold uppercase tracking-[0.07em] ${active ? "text-accent-text" : "text-faint"}`}>
        {label}
      </span>
    </button>
  );
}
