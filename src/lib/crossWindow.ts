import { useEffect, useState } from "react";
import { emit, listen } from "@tauri-apps/api/event";

/**
 * A value one window owns and others show, kept only in memory: the owner says it on every change, and again when a
 * window that opened later asks.
 */
export function announce(event: string, read: () => unknown): { say: () => void; stop: () => void } {
  const say = () => void emit(event, read()).catch(() => {});
  const asked = listen(`${event}-ask`, say);
  say();
  return { say, stop: () => void asked.then((f) => f(), () => {}) };
}

export function useAnnounced<T>(event: string, initial: T): T {
  const [value, setValue] = useState(initial);
  useEffect(() => {
    const heard = listen<T>(event, (e) => setValue(e.payload));
    void heard.then(() => emit(`${event}-ask`)).catch(() => {});
    return () => void heard.then((f) => f(), () => {});
  }, [event]);
  return value;
}
