import type { ReactNode } from "react";
import Accordion from "./Accordion";
import { useFold } from "../lib/useFold";

type Props = {
  /** The tab that owns the block, and the block's name inside it: together they key the remembered state. */
  tab: string;
  id: string;
  /** What stays visible when the block is folded. */
  title: ReactNode;
  className?: string;
  /** A short line shown beside the title only while the block is folded, so folding never hides what matters most. */
  summary?: ReactNode;
  children: ReactNode;
};

/** A titled block of a tab: click the title to fold it down to that title, click again to open it. Starts open. */
export default function FoldBlock({ tab, id, title, summary, className, children }: Props) {
  const [open, toggle] = useFold(tab, id);
  return (
    <Accordion
      id={`fold-${tab}-${id}`}
      level={3}
      animate
      open={open}
      onToggle={toggle}
      className={className}
      headingClassName="mb-1"
      buttonClassName="rounded px-0.5 text-[10.5px] font-bold uppercase tracking-[0.12em] text-muted hover:text-fg"
      title={
        <>
          <span className="canto-fold-title flex shrink-0 items-center gap-1.5 whitespace-nowrap">{title}</span>
          {!open && summary ? <span className="min-w-0 truncate text-[11px] font-normal normal-case tracking-normal text-muted">{summary}</span> : null}
          <span aria-hidden="true" className="h-px min-w-4 flex-1 bg-edge" />
        </>
      }
    >
      {children}
    </Accordion>
  );
}
