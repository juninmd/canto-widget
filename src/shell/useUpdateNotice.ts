import { useEffect, useRef } from "react";
import { api } from "../lib/api";
import type { Toast } from "../lib/toast";
import { t } from "../i18n";
import { useUpdateNoticeHours } from "./updateNoticePref";

const FIRST_CHECK_MS = 5_000;
const HOUR_MS = 60 * 60 * 1000;

/** Checks in the background and tells the user once per new version; Settings shows the details. */
export function useUpdateNotice(notify: (t: Toast) => void, openSettings: () => void) {
  const told = useRef<string | null>(null);
  const hours = useUpdateNoticeHours();
  useEffect(() => {
    if (hours === 0) return;
    async function check() {
      try {
        const info = await api.updateCheck();
        if (!info?.available || told.current === info.latest) return;
        told.current = info.latest;
        notify({ message: t("update.available", { version: info.latest }), action: { label: t("update.view"), run: openSettings } });
      } catch {
        // Offline or no release yet: the Settings section shows the error when the user asks.
      }
    }
    const first = setTimeout(() => void check(), FIRST_CHECK_MS);
    const every = setInterval(() => void check(), hours * HOUR_MS);
    return () => {
      clearTimeout(first);
      clearInterval(every);
    };
  }, [notify, openSettings, hours]);
}
