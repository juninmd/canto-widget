import type { SharedFocus } from "./sharedFocus";

const R = 6;
const LENGTH = 2 * Math.PI * R;

/** How much of the estimate is gone; a full ring without one, since there is nothing to measure against. */
export default function FocusRing({ focus, secs }: { focus: SharedFocus; secs: number }) {
  const part = focus.estimateMin ? Math.min(1, secs / (focus.estimateMin * 60)) : 1;
  const over = !!focus.estimateMin && secs > focus.estimateMin * 60;
  return (
    <svg aria-hidden width="16" height="16" viewBox="0 0 16 16" fill="none" strokeWidth="2.5" className={`shrink-0 -rotate-90 ${over ? "text-danger" : "text-accent"}`}>
      <circle cx="8" cy="8" r={R} stroke="var(--color-edge)" />
      <circle cx="8" cy="8" r={R} stroke="currentColor" strokeLinecap="round" strokeDasharray={`${part * LENGTH} ${LENGTH}`} />
    </svg>
  );
}
