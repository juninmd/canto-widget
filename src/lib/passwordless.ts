import { useCallback, useEffect, useState } from "react";
import { api } from "./api";

/** Dispatched when the vault gains or loses its password: the lock button, the shortcut and the settings follow it. */
export const PASSWORD_EVENT = "canto:password";

export function announcePassword(): void {
  window.dispatchEvent(new CustomEvent(PASSWORD_EVENT));
}

/** Whether the vault opens by itself; `null` until Rust answers. */
export function usePasswordless(): boolean | null {
  const [on, setOn] = useState<boolean | null>(null);
  const read = useCallback(() => {
    void api
      .status()
      .then((s) => setOn(s?.passwordless === true))
      .catch(() => {});
  }, []);
  useEffect(() => {
    read();
    window.addEventListener(PASSWORD_EVENT, read);
    return () => window.removeEventListener(PASSWORD_EVENT, read);
  }, [read]);
  return on;
}
