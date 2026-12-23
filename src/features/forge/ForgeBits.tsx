import type { ReactNode } from "react";

const VALUE_TONE = { default: "text-fg", accent: "text-accent-text", warn: "text-warn", danger: "text-danger", ok: "text-ok" } as const;

/** Flat surface shared by the forge panels: thin border, token background, no skin-specific glow. */
export function Panel({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`flex shrink-0 flex-col gap-2 rounded-xl border border-edge bg-ink/40 p-3 ${className}`}>{children}</div>;
}

export function GroupLabel({ children, right }: { children: ReactNode; right?: ReactNode }) {
  return (
    <div className="flex items-center gap-2 px-0.5">
      <h3 className="min-w-0 flex-1 truncate text-xs font-semibold uppercase tracking-wider text-muted">{children}</h3>
      {right}
    </div>
  );
}

export function Chip({
  on,
  onClick,
  children,
  label,
  title,
  className = "",
}: {
  on: boolean;
  onClick: () => void;
  children: ReactNode;
  label?: string;
  title?: string;
  className?: string;
}) {
  return (
    <button
      type="button"
      aria-pressed={on}
      aria-label={label}
      title={title}
      onClick={onClick}
      className={`canto-hit inline-flex shrink-0 items-center gap-1 rounded-md border px-2 text-xs font-medium transition-colors ${
        on ? "border-accent/65 bg-accent/12 text-accent-text" : "border-edge bg-ink/40 text-muted hover:border-line hover:bg-hover hover:text-fg"
      } ${className}`}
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
      aria-pressed={expanded === undefined ? on : undefined}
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

export function FilterTile({
  active,
  onClick,
  value,
  label,
  ariaLabel,
  title,
  tone = "default",
  className = "",
}: {
  active: boolean;
  onClick: () => void;
  value: ReactNode;
  label: string;
  ariaLabel?: string;
  title?: string;
  tone?: keyof typeof VALUE_TONE;
  className?: string;
}) {
  return (
    <button
      type="button"
      aria-pressed={active}
      aria-label={ariaLabel}
      title={title}
      onClick={onClick}
      className={`flex min-w-0 flex-col items-start gap-0.5 rounded-lg border px-1 py-1 text-left transition-colors ${
        active ? "border-accent/70 bg-accent/12" : "border-edge bg-ink/40 hover:border-line hover:bg-hover/60"
      } ${className}`}
    >
      <span className={`font-mono text-sm font-semibold leading-tight tabular-nums ${VALUE_TONE[tone]}`}>{value}</span>
      <span className={`max-w-full text-[0.625rem] font-medium leading-3 ${active ? "text-accent-text" : "text-faint"}`}>{label}</span>
    </button>
  );
}
