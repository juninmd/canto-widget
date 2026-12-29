import { afterEach, mock } from "bun:test";
import { GlobalRegistrator } from "@happy-dom/global-registrator";

// Hook tests need a DOM; reduced motion by default keeps removals synchronous (the animated path has its own test).
GlobalRegistrator.register({ settings: { device: { prefersReducedMotion: "reduce" } } });
(globalThis as unknown as { IS_REACT_ACT_ENVIRONMENT: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
// Assertions are on the pt-BR text; happy-dom reports an en-US system language.
localStorage.setItem("canto.language", "pt-BR");
// The real module needs exports that a mocked `core` leaves out, so importing it would fail; a file that cares mocks its own.
const idle = () => Promise.resolve(() => {});
const events = { ...(await import("@tauri-apps/api/event")), emit: () => Promise.resolve(), emitTo: () => Promise.resolve(), listen: idle, once: idle };
mock.module("@tauri-apps/api/event", () => events);
// The shown flag is module state shared by every file in the run: a test that hides the widget must not mute the next.
const { setWindowShown } = await import("./lib/windowShown");
afterEach(() => setWindowShown(true));
// The parser arrives a tick after the first paint in the app; tests assert on the rendered markdown right away.
await (await import("./lib/markdown")).loadMarkdown();
