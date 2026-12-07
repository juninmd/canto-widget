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
  children: ReactNode;
};

/** A titled block of a tab: click the title to fold it down to that title, click again to open it. Starts open. */
export default function FoldBlock({ tab, id, title, className, children }: Props) {
  const [open, toggle] = useFold(tab, id);
  return (
    <Accordion
      id={`fold-${tab}-${id}`}
      level={3}
      open={open}
      onToggle={toggle}
      className={className}
      headingClassName="mb-1"
      buttonClassName="rounded px-0.5 text-[10.5px] font-semibold uppercase tracking-wide text-faint hover:text-fg"
      title={title}
    >
      {children}
    </Accordion>
  );
}
