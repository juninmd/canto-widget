import type { ReactNode } from "react";

export function Panel({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`flex shrink-0 flex-col gap-2 rounded-xl border border-edge bg-ink/40 p-3 ${className}`}>{children}</div>;
}
