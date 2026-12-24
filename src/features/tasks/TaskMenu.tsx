import { useId } from "react";
import { t } from "../../i18n";
import { MoreIcon } from "../../components/Icons";
import { useMenu } from "../../lib/useMenu";

const ITEM = "canto-hit flex min-h-[32px] w-full items-center rounded-lg px-2.5 text-left text-[12.5px] text-fg hover:bg-hover active:bg-active";

type Props = {
  canClearDone: boolean;
  canDeferOpen: boolean;
  onSummary: () => void;
  onCarryOver: () => void;
  onDeferOpen: () => void;
  onClearDone: () => void;
};

/** The "⋯" menu for the day's list actions. */
export default function TaskMenu({ canClearDone, canDeferOpen, onSummary, onCarryOver, onDeferOpen, onClearDone }: Props) {
  const { open, setOpen, root, button, pick, onKeyDown } = useMenu();
  const menuId = useId();

  return (
    <div ref={root} className="relative shrink-0" onKeyDown={onKeyDown}>
      <button
        ref={button}
        type="button"
        aria-label={t("uiTasksNotes.menu.more")}
        title={t("uiTasksNotes.menu.more")}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={open ? menuId : undefined}
        onClick={() => setOpen(!open)}
        onKeyDown={(e) => {
          if (e.key !== "ArrowDown" || open) return;
          e.preventDefault();
          setOpen(true);
        }}
        className="canto-hit grid size-7 place-items-center rounded-lg text-muted hover:bg-hover hover:text-fg active:bg-active aria-expanded:bg-active aria-expanded:text-fg"
      >
        <MoreIcon />
      </button>
      {open && (
        <div
          id={menuId}
          role="menu"
          aria-label={t("uiTasksNotes.menu.more")}
          className="absolute right-0 top-full z-20 mt-1 min-w-[12.5rem] rounded-xl border border-edge bg-panel p-1 shadow-raised motion-safe:animate-surgir motion-reduce:animate-fade"
        >
          <button type="button" role="menuitem" title={t("tasks.summaryHint")} onClick={pick(onSummary)} className={ITEM}>
            {t("summary.heading")}
          </button>
          <button type="button" role="menuitem" title={t("tasks.carryOverHint")} onClick={pick(onCarryOver)} className={ITEM}>
            {t("tasks.carryOver")}
          </button>
          {canDeferOpen && (
            <button type="button" role="menuitem" title={t("tasks.deferOpenHint")} onClick={pick(onDeferOpen)} className={ITEM}>
              {t("tasks.deferOpen")}
            </button>
          )}
          {canClearDone && (
            <>
              <hr className="mx-1 my-1 border-edge" />
              <button type="button" role="menuitem" title={t("tasks.clearDoneHint")} onClick={pick(onClearDone)} className={ITEM}>
                {t("tasks.clearDone")}
              </button>
            </>
          )}
        </div>
      )}
    </div>
  );
}
