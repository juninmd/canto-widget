import { emit } from "@tauri-apps/api/event";
import { api } from "../../lib/api";
import { OPEN_TAB_EVENT, TASKS_CHANGED_EVENT } from "./alertEvents";

const open = (tab: string) => {
  void emit(OPEN_TAB_EVENT, tab);
  void api.mainShow();
};

/** What an alert asks of the main window, from whichever window draws it. */
export const alertOpeners = {
  onCompleted: () => void emit(TASKS_CHANGED_EVENT),
  onOpenModels: () => open("models"),
  onOpenNotes: () => open("notes"),
};
