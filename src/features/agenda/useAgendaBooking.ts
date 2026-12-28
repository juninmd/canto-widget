import { useRef, useState } from "react";
import { api, errText, type Task } from "../../lib/api";
import { t } from "../../i18n";
import type { TrayPlan } from "./agendaTrayPlan";

type Args = {
  onError: (m: string) => void;
  onBooked?: (message: string) => void;
  onScheduled: () => void;
};

/** Booking tasks from the agenda tray: one chip at a time or a planned batch. */
export function useAgendaBooking({ onError, onBooked, onScheduled }: Args) {
  // A double click on "+ task" would book it twice and toast twice before the list reloads.
  const booking = useRef(new Set<string>());
  function schedule(task: Task, time: string) {
    if (booking.current.has(task.id)) return;
    booking.current.add(task.id);
    api
      .taskSetSchedule(task.id, time, task.repetir ?? null)
      .then(() => {
        onScheduled();
        onBooked?.(t("agenda.booked", { title: task.title, time }));
      })
      .catch((e) => onError(errText(e)))
      .finally(() => booking.current.delete(task.id));
  }
  // Sequential so an error stops the batch and no two chips book the same slot before reload.
  const schedulingAll = useRef(false);
  const [schedulingAllBusy, setSchedulingAllBusy] = useState(false);
  async function scheduleAll(planned: TrayPlan[]) {
    if (schedulingAll.current) return;
    schedulingAll.current = true;
    setSchedulingAllBusy(true);
    let booked = 0;
    try {
      for (const item of planned) {
        if (item.time === null) continue;
        await api.taskSetSchedule(item.task.id, item.time, item.task.repetir ?? null);
        booked += 1;
      }
      onScheduled();
      onBooked?.(t("plan.scheduledAll", { n: booked }));
    } catch (e) {
      onError(errText(e));
      onScheduled();
    } finally {
      schedulingAll.current = false;
      setSchedulingAllBusy(false);
    }
  }
  return { schedule, scheduleAll, schedulingAllBusy };
}
