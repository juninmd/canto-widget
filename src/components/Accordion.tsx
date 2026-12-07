import type { ReactNode } from "react";
import { ChevronIcon } from "./Icons";

type Props = {
  /** Prefix of the ids that tie the button to its panel. */
  id: string;
  open: boolean;
  onToggle: () => void;
  /** What the header shows beside the chevron; the whole row is the button. */
  title: ReactNode;
  /** Heading level the button lives in, one under whatever holds the accordion. */
  level?: 2 | 3;
  /** Names the section as a landmark, when the page has several. */
  label?: string;
  className?: string;
  headingClassName?: string;
  buttonClassName?: string;
  panelClassName?: string;
  children: ReactNode;
};

/**
 * A header that shows or hides its content on click or Enter/Space, never on hover.
 * The body stays mounted when closed: what it holds loads its state once, not on every open.
 */
export default function Accordion({ id, open, onToggle, title, level = 2, label, className, headingClassName, buttonClassName = "", panelClassName, children }: Props) {
  const Heading = level === 2 ? "h2" : "h3";
  return (
    <section aria-label={label} className={className}>
      <Heading className={headingClassName}>
        <button
          type="button"
          id={`${id}-header`}
          aria-expanded={open}
          aria-controls={`${id}-panel`}
          onClick={onToggle}
          className={`canto-hit flex w-full items-center gap-2 text-left ${buttonClassName}`}
        >
          {title}
          <span aria-hidden="true" className={`ml-auto text-muted transition-transform ${open ? "rotate-90" : ""}`}>
            <ChevronIcon dir="right" />
          </span>
        </button>
      </Heading>
      <div id={`${id}-panel`} hidden={!open} className={panelClassName}>
        {children}
      </div>
    </section>
  );
}
