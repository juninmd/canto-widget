import { useSyncExternalStore } from "react";
import { api } from "./api";
import { IS_MAC, TOGGLE_LABEL } from "./platform";
import { prettyAccelerator } from "./accelerator";

let label = TOGGLE_LABEL;
let loaded = false;
const listeners = new Set<() => void>();

/** `accelerator` is what Rust parses ("Ctrl+Shift+Space"); null means the platform default. */
export function setToggleLabel(accelerator: string | null) {
  label = accelerator ? prettyAccelerator(accelerator, IS_MAC) : TOGGLE_LABEL;
  listeners.forEach((l) => l());
}

function load() {
  if (loaded) return;
  loaded = true;
  api.toggleShortcutGet().then(
    (info) => info && setToggleLabel(info.accelerator === info.default ? null : info.accelerator),
    () => {},
  );
}

/** The show/hide shortcut as the user set it, for hints and tooltips. */
export function useToggleLabel(): string {
  load();
  return useSyncExternalStore(
    (cb) => {
      listeners.add(cb);
      return () => listeners.delete(cb);
    },
    () => label,
  );
}
