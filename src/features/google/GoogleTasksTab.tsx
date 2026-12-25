import { googleGate } from "./google";
import GoogleGate from "./GoogleGate";
import GoogleTasksList from "./GoogleTasksList";
import { useGoogleTasks } from "./useGoogleTasks";
import ErrorBanner from "../../components/ErrorBanner";
import Skeleton from "../../components/Skeleton";
import ViewSwitch from "../../components/ViewSwitch";
import { useRefreshEvent } from "../../lib/useRefreshEvent";
import { useViewPref } from "../../lib/useViewPref";
import { t } from "../../i18n";

type Props = { today: string; onError: (message: string) => void };

const VIEWS = ["list", "grid"] as const;

/** Google Tasks on its own tab. While it is visible the Tasks tab drops its section, so the list never shows twice. */
export default function GoogleTasksTab({ today, onError }: Props) {
  const google = useGoogleTasks(onError);
  const { tasks, error, loading, load } = google;
  const [view, setView] = useViewPref("gtasks", VIEWS);
  useRefreshEvent("gtasks", () => void load());

  const gate = googleGate(error);
  if (gate) return <GoogleGate kind={gate} onConnected={() => void load()} />;
  const failed = error && <ErrorBanner message={error} busy={loading} onRetry={() => void load()} />;
  if (tasks === null) return failed || <Skeleton label={t("google.fetching")} rows={4} />;

  return (
    <section aria-label={t("gtasks.title")} className="flex h-full flex-col gap-2">
      <div className="flex items-center gap-1">
        <h3 className="min-w-0 flex-1 px-1 text-[11px] uppercase tracking-wider text-faint">
          {t("gtasks.title")} · {tasks.length}
        </h3>
        <ViewSwitch value={view} options={VIEWS} onChange={setView} />
      </div>
      {failed}
      <GoogleTasksList state={google} tasks={tasks} today={today} view={view} className="min-h-0 flex-1 overflow-y-auto pr-1" />
    </section>
  );
}
