import { useLayoutEffect, useState, type ReactNode } from "react";
import { CheckIcon } from "../../components/Icons";
import { useMenu } from "../../lib/useMenu";

const ICON_BUTTON = "canto-hit inline-flex h-7 min-w-7 items-center justify-center gap-1 rounded-lg px-1.5 text-muted hover:bg-hover hover:text-fg active:bg-active";
const ITEM = "canto-hit flex min-h-8 w-full items-center gap-2 rounded-lg px-2.5 text-left text-xs hover:bg-hover active:bg-active";

export type ForgeMenuItem = {
  key: string;
  label: string;
  onSelect: () => void;
  /** Present on radio items: the one that is on. */
  checked?: boolean;
  danger?: boolean;
  /** Draws a rule above the item. */
  divider?: boolean;
};

type Props = { label: string; title?: string; icon: ReactNode; items: ForgeMenuItem[]; menuLabel?: string; className?: string };

/** Icon button that opens a small menu, on whichever side has room. */
export default function ForgeMenu({ label, title, icon, items, menuLabel, className = "" }: Props) {
  const { open, setOpen, root, button, pick, onKeyDown } = useMenu();
  const [up, setUp] = useState(false);
  const [start, setStart] = useState(false);

  // Opens upward when the list would be cut by the scroll area (or the window) below and there is room above.
  useLayoutEffect(() => {
    if (!open) return;
    const menu = root.current?.querySelector<HTMLElement>('[role="menu"]');
    const btn = button.current;
    if (!menu || !btn) return;
    let top = 0;
    let bottom = window.innerHeight;
    for (let el = root.current?.parentElement; el; el = el.parentElement) {
      const o = getComputedStyle(el).overflowY;
      if (o === "auto" || o === "scroll" || o === "hidden") {
        const r = el.getBoundingClientRect();
        top = Math.max(top, r.top);
        bottom = Math.min(bottom, r.bottom);
      }
    }
    const b = btn.getBoundingClientRect();
    const h = menu.offsetHeight + 4;
    setUp(b.bottom + h > bottom && b.top - h >= top);
    // Right-aligned by default; a button near the left edge opens rightward instead of being cut.
    setStart(b.right - menu.offsetWidth < 0);
  }, [open]);

  return (
    <div ref={root} className="relative" onKeyDown={onKeyDown}>
      <button
        ref={button}
        type="button"
        aria-label={label}
        title={title ?? label}
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
        className={`${ICON_BUTTON} ${className}`}
      >
        {icon}
      </button>
      {open && (
        <div role="menu" aria-label={menuLabel ?? label} className={`absolute ${start ? "left-0" : "right-0"} z-30 min-w-48 rounded-xl border border-edge bg-panel p-1 shadow-raised ${up ? "bottom-full mb-1" : "top-full mt-1"}`}>
          {items.map((it) => (
            <div key={it.key}>
              {it.divider && <hr className="mx-1 my-1 border-edge" />}
              <button
                type="button"
                role={it.checked === undefined ? "menuitem" : "menuitemradio"}
                aria-checked={it.checked}
                onClick={pick(it.onSelect)}
                className={`${ITEM} ${it.danger ? "text-danger" : it.checked ? "font-semibold text-accent-text" : "text-fg"}`}
              >
                {it.checked !== undefined && (
                  <span aria-hidden="true" className={`grid size-3 shrink-0 place-items-center ${it.checked ? "text-accent-text" : ""}`}>
                    {it.checked && <CheckIcon />}
                  </span>
                )}
                {it.label}
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
