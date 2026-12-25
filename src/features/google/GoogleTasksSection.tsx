import { useEffect, useState } from "react";
import { googleGate } from "./google";
import GoogleTasksList from "./GoogleTasksList";
import { useGoogleTasks } from "./useGoogleTasks";
import { t } from "../../i18n";
import ViewSwitch from "../../components/ViewSwitch";
import { useViewPref } from "../../lib/useViewPref";

type Props = { today: string; onError: (message: string) => void };

const VIEWS = ["list", "grid"] as const;
const OPEN_KEY = "canto.gtasksOpen";
const savedOpen = () => {
  try {
    return localStorage.getItem(OPEN_KEY) !== "0";
  } catch {
    return true;
  }
};

/** Open tasks of the default Google Tasks list under the day's tasks, with their own capture. Without a Google
 *  login it stays out of the way: the Tasks tab is for everyone. */
export default function GoogleTasksSection({ today, onError }: Props) {
  const google = useGoogleTasks(onError);
  const { tasks, error } = google;
  const [open, setOpen] = useState(savedOpen);
  const [view, setView] = useViewPref("gtasks", VIEWS);

  useEffect(() => {
    if (error && googleGate(error) === null) onError(error);
  }, [error, onError]);

  if (tasks === null || error) return null;

  return (
    <section aria-label={t("gtasks.title")} className={`wx-glass flex shrink-0 flex-col gap-1 overflow-y-auto p-2 ${view === "grid" ? "max-h-[62%]" : "max-h-[38%]"}`}>
      <div className="flex items-center gap-1">
      <h3 className="min-w-0 flex-1">
        <button
          type="button"
          aria-expanded={open}
          onClick={() => {
            setOpen(!open);
            try {
              localStorage.setItem(OPEN_KEY, open ? "0" : "1");
            } catch {
              // A blocked storage only forgets the choice.
            }
          }}
          className="canto-hit flex w-full items-center gap-1 px-1 text-[11px] uppercase tracking-wider text-faint hover:text-fg"
        >
          <span className="flex-1 text-left">
            {t("gtasks.title")} · {tasks.length}
          </span>
          <span aria-hidden="true" className={`transition-transform ${open ? "rotate-180" : ""}`}>
            ▾
          </span>
        </button>
      </h3>
      {open && <ViewSwitch value={view} options={VIEWS} onChange={setView} />}
      </div>
      {open && <GoogleTasksList state={google} tasks={tasks} today={today} view={view} />}
    </section>
  );
}
