import type { StepKind } from "./routineModel";

const PATHS: Record<StepKind, string> = {
  manual: "M5 12.5l4.5 4.5L19 7.5",
  page: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18ZM3.5 12h17M12 3c2.5 2.6 3.7 5.6 3.7 9s-1.2 6.4-3.7 9c-2.5-2.6-3.7-5.6-3.7-9S9.500 5.600 12 3Z",
  program: "M4 5h16a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1ZM3 9.500h18M6.500 7.300h.01M9.500 7.300h.01",
  webhook: "M13 2.500 4.500 13.500H11L10 21.500l9-11.500h-6.500L13 2.500Z",
};

/** What a step does, at a glance: a mark, a globe, a window or a bolt. */
export default function StepIcon({ kind, size = 14 }: { kind: StepKind; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="shrink-0">
      <path d={PATHS[kind]} />
    </svg>
  );
}
