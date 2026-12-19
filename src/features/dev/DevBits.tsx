import type { ReactNode } from "react";
import { useCopied } from "../../lib/useCopied";
import { t } from "../../i18n";
import { CheckIcon } from "../../components/Icons";
import { CopyGlyph } from "./DevIcons";

export const copyText = (text: string) => void navigator.clipboard?.writeText(text).catch(() => {});

/** A command or value to read and copy; the button says "copiado" for a moment. */
export function CopyLine({ text, label }: { text: string; label?: string }) {
  const [copied, flash] = useCopied();
  return (
    <div className="flex min-w-0 items-center gap-1 rounded-lg border border-edge/70 bg-ink/45 py-0.5 pl-2.5 pr-0.5 font-mono text-[11px] text-muted">
      <code className="min-w-0 flex-1 truncate select-all" title={text}>
        {text}
      </code>
      <button
        type="button"
        aria-label={label ?? t("dev.copy")}
        title={copied ? t("dev.copied") : t("dev.copy")}
        onClick={() => (copyText(text), flash(text))}
        className="canto-hit grid size-6 shrink-0 place-items-center rounded-md text-faint transition-colors hover:bg-hover hover:text-fg"
      >
        {copied ? <CheckIcon /> : <CopyGlyph />}
      </button>
    </div>
  );
}

export function Chip({ on, onClick, children, label }: { on: boolean; onClick: () => void; children: ReactNode; label?: string }) {
  return (
    <button
      type="button"
      aria-pressed={on}
      aria-label={label}
      onClick={onClick}
      className={`canto-hit min-h-[26px] rounded-md border px-2 text-[11px] font-medium transition-colors ${
        on
          ? "border-accent/45 bg-accent/10 text-accent-text"
          : "border-edge/80 bg-ink/30 text-muted hover:border-line/60 hover:bg-hover/50 hover:text-fg"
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
          ? "border-accent/45 bg-accent/10"
          : "border-edge/80 bg-ink/35 hover:border-line/60 hover:bg-hover/40"
      }`}
    >
      <span className={`font-mono text-[14px] font-semibold leading-tight tabular-nums ${VALUE_TONE[tone]}`}>{value}</span>
      <span className={`max-w-full truncate text-[9.5px] font-semibold uppercase tracking-[0.07em] ${active ? "text-accent-text" : "text-faint"}`}>
        {label}
      </span>
    </button>
  );
}

export function Panel({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`flex shrink-0 flex-col gap-2 rounded-xl border border-edge/80 bg-ink/35 p-3 ${className}`}>{children}</div>;
}

export function GroupLabel({ children, right }: { children: ReactNode; right?: ReactNode }) {
  return (
    <div className="flex items-center gap-2 px-0.5">
      <h3 className="min-w-0 flex-1 truncate text-[10.5px] font-semibold uppercase tracking-[0.08em] text-muted">{children}</h3>
      {right}
    </div>
  );
}
