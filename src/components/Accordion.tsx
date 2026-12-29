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
  /** Slides the body open and shut instead of cutting; a closed body stays mounted but inert, and motion-reduce skips the slide. */
  animate?: boolean;
  children: ReactNode;
};

/**
 * A header that shows or hides its content on click or Enter/Space, never on hover.
 * The body stays mounted when closed: what it holds loads its state once, not on every open.
 */
export default function Accordion({ id, open, onToggle, title, level = 2, label, className, headingClassName, buttonClassName = "", panelClassName, animate = false, children }: Props) {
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
          <span aria-hidden="true" className={`ml-auto shrink-0 text-muted transition-transform ${open ? "rotate-90" : ""}`}>
            <ChevronIcon dir="right" />
          </span>
        </button>
      </Heading>
      {animate ? (
        <div
          id={`${id}-panel`}
          inert={!open}
          className={`grid transition-[grid-template-rows,opacity,visibility] duration-200 ease-out motion-reduce:transition-none ${open ? "visible grid-rows-[1fr] opacity-100" : "invisible grid-rows-[0fr] opacity-0"}`}
        >
          <div className={`min-h-0 overflow-hidden ${panelClassName ?? ""}`}>{children}</div>
        </div>
      ) : (
        <div id={`${id}-panel`} hidden={!open} className={`canto-abre ${panelClassName ?? ""}`}>
          {children}
        </div>
      )}
    </section>
  );
}
