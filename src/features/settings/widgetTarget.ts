import { useEffect, useState } from "react";
import { emit, listen } from "@tauri-apps/api/event";
import { openTab } from "../widgets/widgetActions";
import { savePlace, type Place } from "./settingsPlace";

const EDIT_EVENT = "canto://widget-edit";
const KEY = "canto.widgetEdit";
const PLACE: Place = { group: "app", page: "widgets" };

/** From a widget's own window: Ajustes opens on it. Saved too, since Ajustes may not be on screen yet to hear it. */
export function editWidget(id: string): void {
  savePlace(PLACE);
  try {
    localStorage.setItem(KEY, id);
  } catch {
    /* blocked storage: Ajustes opens on the list instead */
  }
  void emit(EDIT_EVENT, id);
  openTab("settings");
}

function take(): string | null {
  try {
    const id = localStorage.getItem(KEY);
    localStorage.removeItem(KEY);
    return id;
  } catch {
    return null;
  }
}

function useAsked(run: (id: string) => void): void {
  useEffect(() => {
    const off = listen<string>(EDIT_EVENT, (e) => run(e.payload));
    return () => void off.then((f) => f(), () => {});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
}

/** Ajustes already on screen turns to the page of the widgets. */
export const useWidgetPage = (go: (place: Place) => void) => useAsked(() => go(PLACE));

/** The widget being edited; null shows the list. */
export function useEdited(): [string | null, (id: string | null) => void] {
  const [id, setId] = useState<string | null>(take);
  useAsked((asked) => {
    take();
    setId(asked);
  });
  return [id, setId];
}
