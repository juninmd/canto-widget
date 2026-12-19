import type { ReactNode } from "react";

export const PANEL = "rounded-xl border border-edge bg-ink/40";
export const SECTION = "text-[10px] font-semibold tracking-wider text-faint uppercase";

const CHIP = "canto-hit inline-flex min-h-[26px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-md border px-2 text-[11px] font-medium transition-colors";
const CHIP_ON = "border-accent/65 bg-accent/12 text-accent-text";
const CHIP_OFF = "border-edge bg-ink/40 text-muted hover:border-line/70 hover:bg-hover/60 hover:text-fg";

export function ToggleChip({
  on,
  onClick,
  children,
  title,
  label,
}: {
  on: boolean;
  onClick: () => void;
  children: ReactNode;
  title?: string;
  label?: string;
}) {
  return (
    <button
      type="button"
      aria-pressed={on}
      aria-label={label}
      title={title}
      onClick={onClick}
      className={`${CHIP} ${on ? CHIP_ON : CHIP_OFF}`}
    >
      {children}
    </button>
  );
}

export function IconButton({
  label,
  title,
  onClick,
  children,
  pressed,
  disabled = false,
}: {
  label: string;
  title?: string;
  onClick: () => void;
  children: ReactNode;
  pressed?: boolean;
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      aria-pressed={pressed}
      title={title ?? label}
      disabled={disabled}
      onClick={onClick}
      className={`canto-hit grid size-7 shrink-0 place-items-center rounded-md transition-colors disabled:opacity-40 ${
        pressed ? "bg-accent/12 text-accent-text" : "text-faint hover:bg-hover hover:text-fg"
      }`}
    >
      {children}
    </button>
  );
}

export function Panel({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`${PANEL} ${className}`}>{children}</div>;
}
