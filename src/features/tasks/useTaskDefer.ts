import { useCallback } from "react";
import { api, errText, type Task } from "../../lib/api";
import { useToast } from "../../lib/toast";
import { t } from "../../i18n";
import { shiftDay, shortDay } from "./defer";

type Move = { id: string; from: string };

/** The day a task can be deferred to: repeated series stay anchored to their rule. */
export const canDefer = (task: Task) => !task.done && !task.repetir && !task.extended_repeat;

/** Moves tasks to another day, with one toast that puts every moved task back. */
export function useTaskDefer(today: string, reload: () => Promise<void>, onError: (m: string) => void) {
  const notify = useToast();

  const restore = useCallback(
    async (moves: Move[]) => {
      let failure: string | null = null;
      for (const move of moves) {
        try {
          await api.taskMoveDay(move.id, move.from);
        } catch (e) {
          failure ??= errText(e);
        }
      }
      await reload();
      if (failure) onError(failure);
    },
    [reload, onError],
  );

  const move = useCallback(
    async (task: Task, day: string) => {
      if (day === task.day) return;
      try {
        await api.taskMoveDay(task.id, day);
        await reload();
        const when = day === shiftDay(today, 1) ? t("tasks.deferTomorrow") : shortDay(day);
        notify({
          message: t("tasks.deferredTo", { title: task.title, day: when }),
          action: { label: t("toast.undo"), run: () => void restore([{ id: task.id, from: task.day }]) },
        });
      } catch (e) {
        onError(errText(e));
      }
    },
    [today, reload, notify, onError, restore],
  );

  const deferOpen = useCallback(
    async (tasks: Task[]) => {
      const day = shiftDay(today, 1);
      const moves: Move[] = [];
      let failure: string | null = null;
      for (const task of tasks.filter(canDefer)) {
        try {
          await api.taskMoveDay(task.id, day);
          moves.push({ id: task.id, from: task.day });
        } catch (e) {
          failure = errText(e);
          break;
        }
      }
      if (moves.length > 0) {
        await reload();
        notify({
          message: moves.length === 1 ? t("tasks.deferredOne") : t("tasks.deferredMany", { n: moves.length }),
          action: { label: t("toast.undo"), run: () => void restore(moves) },
        });
      }
      if (failure) onError(failure);
    },
    [today, reload, notify, onError, restore],
  );

  return { move, deferOpen };
}
