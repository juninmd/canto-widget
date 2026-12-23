import { useRef, type ReactNode } from "react";
import type { ChecksStatus } from "../../lib/api";
import { t, type MessageKey } from "../../i18n";
import { CheckIcon, CrossIcon } from "../../components/Icons";

export type PillTone = "ok" | "bad" | "warn" | "info" | "neutral";

// Flat: a dot in the tone and the word, no filled capsule.
const TONE: Record<PillTone, string> = {
  ok: "text-ok before:bg-ok",
  bad: "text-danger before:bg-danger",
  warn: "text-warn before:bg-warn",
  info: "text-cat-meet before:bg-cat-meet",
  neutral: "text-muted before:bg-faint",
};
const DOT = "before:size-1.5 before:shrink-0 before:rounded-full before:content-['']";

/** A small label: the word carries the meaning, the tone's dot only reinforces it. */
export function Pill({ tone, title, children }: { tone: PillTone; title?: string; children: ReactNode }) {
  return (
    <span title={title} className={`inline-flex shrink-0 items-center gap-1 whitespace-nowrap text-xs font-medium leading-5 ${DOT} ${TONE[tone]}`}>
      {children}
    </span>
  );
}

const CI: Record<ChecksStatus, { label: MessageKey; tone: PillTone }> = {
  success: { label: "forge.checks.success", tone: "ok" },
  failure: { label: "forge.checks.failure", tone: "bad" },
  running: { label: "forge.checks.running", tone: "info" },
  none: { label: "forge.checks.none", tone: "neutral" },
};

/** The state is also drawn as an icon and a tone, so color is never the only signal. */
export function CiPill({ status }: { status: ChecksStatus }) {
  const { label, tone } = CI[status];
  const text = t(label);
  // Only a result that arrives while the row is on screen gets the one-shot pulse or shake.
  const first = useRef(status);
  const settled = first.current !== status && (status === "success" || status === "failure");
  return (
    <span
      role="img"
      aria-label={text}
      title={text}
      className={`inline-flex shrink-0 items-center gap-1 whitespace-nowrap text-xs font-medium leading-5 ${TONE[tone]}`}
    >
      {status === "running" && <i aria-hidden="true" data-ci-spin className="canto-ci-spin size-2 rounded-full border-[1.5px] border-current border-t-transparent" />}
      {status === "success" && <CheckIcon />}
      {status === "failure" && <CrossIcon />}
      {settled && <i key={status} aria-hidden="true" data-ci-settled={status} className={`size-1.5 rounded-full bg-current ${status === "success" ? "canto-ci-pass" : "canto-ci-fail"}`} />}
      <span>{text}</span>
    </span>
  );
}

const hueOf = (name: string) => [...name].reduce((h, c) => (h * 31 + c.charCodeAt(0)) % 360, 7);

/** A label as the forge names it; the hue comes from the name so the same label always looks the same. */
export function LabelChip({ name }: { name: string }) {
  const h = hueOf(name);
  return (
    <span
      className="max-w-full truncate rounded-sm border px-1 text-xs font-medium leading-4"
      style={{ borderColor: `hsl(${h} 70% 55% / .45)`, color: `color-mix(in srgb, hsl(${h} 70% 55%) 65%, var(--color-fg))` }}
    >
      {name}
    </span>
  );
}
