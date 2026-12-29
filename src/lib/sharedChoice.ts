import { useEffect, useState } from "react";
import { emit, listen } from "@tauri-apps/api/event";

const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);

/**
 * A choice made in Settings that other windows follow while open. `parse` gets whatever is stored and always answers
 * with a valid value.
 */
export function sharedChoice<T>(key: string, changed: string, parse: (raw: string | null) => T) {
  function load(): T {
    try {
      return parse(localStorage.getItem(key));
    } catch {
      return parse(null);
    }
  }

  function save(next: T) {
    try {
      localStorage.setItem(key, JSON.stringify(next));
    } catch {
      /* the choice lasts until the window reloads */
    }
    window.dispatchEvent(new Event(changed));
    // The `storage` event is not dependable across WKWebView windows on macOS; this reaches the pop-up too.
    try {
      if (typeof emit === "function") void emit(changed, next).catch(() => {});
    } catch {
      /* no Tauri here (a browser preview or a unit test) */
    }
  }

  function useChoice(): T {
    const [value, setValue] = useState(load);
    useEffect(() => {
      const apply = (next: T) => setValue((prev) => (same(prev, next) ? prev : next));
      const sync = () => apply(load());
      window.addEventListener("storage", sync);
      window.addEventListener(changed, sync);
      let stop: (() => void) | undefined;
      let gone = false;
      try {
        if (typeof listen === "function") {
          void listen<T>(changed, (e) => (e.payload ? apply(e.payload) : sync())).then((off) => (gone ? off() : (stop = off)), () => {});
        }
      } catch {
        /* no Tauri here (a browser preview or a unit test) */
      }
      return () => {
        gone = true;
        stop?.();
        window.removeEventListener("storage", sync);
        window.removeEventListener(changed, sync);
      };
    }, []);
    return value;
  }

  return { load, save, useChoice };
}
