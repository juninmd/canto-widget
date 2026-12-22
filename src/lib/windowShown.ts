/** Frozen name: `window.rs` emits it to the window that Rust hides or shows (tray, shortcut, close button, mini-dashboard). */
export const WINDOW_SHOWN_EVENT = "canto://window-shown";

/** Whether this window is on screen. WebView2 keeps `document.hidden` false after `hide()`, so this is tracked by hand. */
let shown = true;
/** Set once the shell says "hidden"/"shown" or the UI hides: the late `isVisible` answer must not undo it. */
let authoritative = false;
const subscribers = new Set<() => void>();
let wired = false;

export function setWindowShown(next: boolean) {
  authoritative = true;
  if (shown === next) return;
  shown = next;
  for (const run of subscribers) run();
}

export function windowShown(): boolean {
  const docVisible = typeof document === "undefined" || !document.hidden;
  return shown && docVisible;
}

/** Any focus or pointer in the window proves it is on screen, so a missed "shown" never leaves polls asleep. */
function wire() {
  if (wired || typeof window === "undefined") return;
  wired = true;
  const seen = () => setWindowShown(true);
  window.addEventListener("focus", seen);
  window.addEventListener("pointermove", seen, { passive: true });
  // Loaded lazily so a tab that only reads visibility pulls no Tauri module; outside Tauri the DOM still applies.
  // Without a target `listen` hears every window: the mini-dashboard hiding would freeze the widget still on screen.
  void Promise.all([import("@tauri-apps/api/event"), import("@tauri-apps/api/window")])
    .then(([{ listen }, { getCurrentWindow }]) =>
      listen<boolean>(WINDOW_SHOWN_EVENT, (e) => setWindowShown(e.payload !== false), { target: getCurrentWindow().label }),
    )
    .catch(() => {});
  // The alert pop-up starts hidden and never sees a "shown" event, so ask the shell instead of assuming.
  void import("@tauri-apps/api/window")
    .then(({ getCurrentWindow }) => getCurrentWindow().isVisible())
    .then((visible) => {
      if (!authoritative) setWindowShown(visible);
    })
    .catch(() => {});
}

export function subscribeWindowShown(run: () => void): () => void {
  wire();
  subscribers.add(run);
  document.addEventListener("visibilitychange", run);
  return () => {
    subscribers.delete(run);
    document.removeEventListener("visibilitychange", run);
  };
}

/** Every UI hide goes through here so polls pause at once, before any OS event arrives. */
export async function hideWindow(): Promise<void> {
  setWindowShown(false);
  const { getCurrentWindow } = await import("@tauri-apps/api/window");
  return getCurrentWindow().hide();
}
