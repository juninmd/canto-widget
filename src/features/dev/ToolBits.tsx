import type { ReactNode } from "react";
import { t } from "../../i18n";
import { span } from "./tools";

const FIELD =
  "canto-field w-full px-2.5 py-2 font-mono text-[11.5px] leading-snug placeholder:text-faint";

export function Area({ id, value, onChange, label, rows = 4 }: { id: string; value: string; onChange: (v: string) => void; label: string; rows?: number }) {
  return (
    <label className="flex shrink-0 flex-col gap-1">
      <span className="text-[10px] font-semibold uppercase tracking-[0.07em] text-faint">{label}</span>
      <textarea id={id} value={value} rows={rows} spellCheck={false} onChange={(e) => onChange(e.target.value)} className={`${FIELD} resize-y`} />
    </label>
  );
}

export function Line({ id, value, onChange, label, placeholder }: { id: string; value: string; onChange: (v: string) => void; label: string; placeholder?: string }) {
  return (
    <label className="flex shrink-0 flex-col gap-1">
      <span className="text-[10px] font-semibold uppercase tracking-[0.07em] text-faint">{label}</span>
      <input
        id={id}
        value={value}
        placeholder={placeholder}
        spellCheck={false}
        onChange={(e) => onChange(e.target.value)}
        className="canto-field h-8 w-full px-2.5 font-mono text-[11.5px] placeholder:text-faint"
      />
    </label>
  );
}

export const Label = ({ children }: { children: ReactNode }) => (
  <p className="shrink-0 text-[10px] font-semibold uppercase tracking-[0.07em] text-faint">{children}</p>
);

const NOTE_TONE = {
  ok: "bg-ok/10 text-ok",
  danger: "bg-danger/10 text-danger",
  warn: "bg-warn/10 text-warn",
  muted: "bg-hover/60 text-muted",
} as const;

const NOTE_DOT = {
  ok: "bg-ok",
  danger: "bg-danger",
  warn: "bg-warn",
  muted: "bg-muted",
} as const;

export const Note = ({ tone = "muted", children }: { tone?: keyof typeof NOTE_TONE; children: ReactNode }) => (
  <span className={`inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-[11px] font-medium ${NOTE_TONE[tone]}`}>
    <span aria-hidden="true" className={`size-1.5 shrink-0 rounded-full ${NOTE_DOT[tone]}`} />
    {children}
  </span>
);

/** "in 3 d" or "3 d ago", from a signed span in milliseconds. */
export function relative(ms: number): string {
  const { n, unit } = span(ms);
  return t(ms < 0 ? "dev.span.ago" : "dev.span.in", { x: t(`dev.span.${unit}`, { n }) });
}

export const Pre = ({ children, max = "max-h-48" }: { children: ReactNode; max?: string }) => (
  <pre className={`${max} shrink-0 overflow-auto rounded-lg border border-edge/70 bg-ink/60 p-2.5 font-mono text-[11px] leading-relaxed whitespace-pre-wrap break-all text-fg`}>
    {children}
  </pre>
);
