import type { ReactNode } from "react";

export { CopyLine, copyText } from "../../components/CopyLine";
export { FilterTile } from "../../components/FilterTile";
export { Panel } from "../../components/Panel";

export function Chip({ on, onClick, children, label }: { on: boolean; onClick: () => void; children: ReactNode; label?: string }) {
  return (
    <button
      type="button"
      aria-pressed={on}
      aria-label={label}
      onClick={onClick}
      className={`canto-hit min-h-[26px] rounded-md border px-2 text-[11px] font-medium transition-colors ${
        on
          ? "border-accent/65 bg-accent/12 text-accent-text"
          : "border-edge bg-ink/40 text-muted hover:border-line/70 hover:bg-hover/60 hover:text-fg"
      }`}
    >
      {children}
    </button>
  );
}

export function IconButton({
  label,
  onClick,
  children,
  danger = false,
  on = false,
  disabled = false,
  expanded,
  className = "",
}: {
  label: string;
  onClick: () => void;
  children: ReactNode;
  danger?: boolean;
  on?: boolean;
  disabled?: boolean;
  expanded?: boolean;
  className?: string;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      aria-expanded={expanded}
      title={label}
      disabled={disabled}
      onClick={onClick}
      className={`canto-hit grid size-7 shrink-0 place-items-center rounded-md transition-colors disabled:cursor-default disabled:opacity-35 ${
        on
          ? "bg-accent/12 text-accent-text"
          : danger
            ? "text-faint hover:bg-danger/12 hover:text-danger"
            : "text-faint hover:bg-hover hover:text-fg"
      } ${className}`}
    >
      {children}
    </button>
  );
}

export function Switch({ on, onChange, label }: { on: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      aria-label={label}
      title={label}
      onClick={() => onChange(!on)}
      className={`relative h-5 w-9 shrink-0 rounded-full border transition-colors ${
        on ? "border-accent bg-accent" : "border-line/70 bg-ink/60 hover:border-line"
      }`}
    >
      <span
        aria-hidden="true"
        className={`absolute left-0.5 top-0.5 size-3.5 rounded-full shadow-sm transition-transform ${on ? "translate-x-4 bg-on-accent" : "translate-x-0 bg-muted"}`}
      />
    </button>
  );
}

export function GroupLabel({ children, right }: { children: ReactNode; right?: ReactNode }) {
  return (
    <div className="flex items-center gap-2 px-0.5">
      <h3 className="min-w-0 flex-1 truncate text-[10.5px] font-semibold uppercase tracking-[0.08em] text-muted">{children}</h3>
      {right}
    </div>
  );
}
