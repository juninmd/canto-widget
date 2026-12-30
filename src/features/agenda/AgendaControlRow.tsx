import AgendaDayBar from "./AgendaDayBar";
import AgendaToolbar from "./AgendaToolbar";
import AgendaViewTabs from "./AgendaViewTabs";
import AgendaWeekBar from "./AgendaWeekBar";
import type { AgendaView } from "./agendaView";

type Props = {
  view: AgendaView;
  onPickView: (v: AgendaView) => void;
  day: string;
  today: string;
  onPickDay: (day: string) => void;
  loading: boolean;
  fetchedAt?: number | null;
  onTestAlert: () => void;
  onRefresh: () => void;
};

/** The single control row: view switch on the left, day/week navigation and refresh on the right. */
export default function AgendaControlRow({ view, onPickView, day, today, onPickDay, loading, fetchedAt, onTestAlert, onRefresh }: Props) {
  return (
    <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
      <AgendaViewTabs view={view} onPick={onPickView} />
      {view !== "meetings" && (
        <div className="ml-auto flex flex-wrap items-center justify-end gap-0.5">
          {view === "week" ? (
            <AgendaWeekBar day={day} today={today} onPick={onPickDay} />
          ) : (
            <AgendaDayBar day={day} today={today} onPick={onPickDay} />
          )}
          <AgendaToolbar loading={loading} fetchedAt={fetchedAt} onTestAlert={onTestAlert} onRefresh={onRefresh} />
        </div>
      )}
    </div>
  );
}
