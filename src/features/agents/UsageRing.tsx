import { levelOfUse, USE_TEXT } from "./usage";

const R = 6;
const LENGTH = 2 * Math.PI * R;

/** How much of a plan is used. The number always goes next to it, so the color is never alone. */
export default function UsageRing({ used, size = 16 }: { used: number; size?: number }) {
  return (
    <svg aria-hidden width={size} height={size} viewBox="0 0 16 16" fill="none" strokeWidth="2.5" className={`shrink-0 -rotate-90 ${USE_TEXT[levelOfUse(used)]}`}>
      <circle cx="8" cy="8" r={R} stroke="var(--color-edge)" />
      <circle cx="8" cy="8" r={R} stroke="currentColor" strokeLinecap="round" strokeDasharray={`${(Math.min(100, used) / 100) * LENGTH} ${LENGTH}`} />
    </svg>
  );
}
