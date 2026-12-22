import { t } from "../../i18n";
import { MoreIcon } from "../../components/Icons";
import { useMenu } from "../../lib/useMenu";

const ICON_BUTTON = "canto-hit grid h-[28px] w-[28px] place-items-center rounded-lg text-muted hover:bg-hover hover:text-fg active:bg-active";
const ITEM = "canto-hit flex min-h-[32px] w-full items-center rounded-lg px-2.5 text-left text-[12.5px] text-fg hover:bg-hover active:bg-active";

/** The "···" actions menu of the Activity tab. */
export default function ActivityMenu({ day, onCopy, onRefresh, onGoal }: { day: boolean; onCopy: () => void; onRefresh: () => void; onGoal: () => void }) {
  const { open, setOpen, root, button, pick, onKeyDown } = useMenu();

  return (
    <div ref={root} className="relative" onKeyDown={onKeyDown}>
      <button ref={button} type="button" aria-label={t("activity.more")} aria-haspopup="menu" aria-expanded={open} onClick={() => setOpen(!open)} className={ICON_BUTTON}>
        <MoreIcon />
      </button>
      {open && (
        <div role="menu" className="absolute right-0 top-full z-20 mt-1 min-w-[12.5rem] rounded-xl border border-edge bg-panel p-1 shadow-raised">
          {day && (
            <button type="button" role="menuitem" onClick={pick(onCopy)} className={ITEM}>
              {t("activity.copy")}
            </button>
          )}
          <button type="button" role="menuitem" onClick={pick(onRefresh)} className={ITEM}>
            {t("activity.refreshNow")}
          </button>
          {day && (
            <>
              <hr className="mx-1 my-1 border-edge" />
              <button type="button" role="menuitem" onClick={pick(onGoal)} className={ITEM}>
                {t("activity.goalMenu")}
              </button>
            </>
          )}
        </div>
      )}
    </div>
  );
}
