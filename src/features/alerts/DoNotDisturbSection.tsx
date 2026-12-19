import { useState } from "react";
import { DND_CHOICES, useDoNotDisturb } from "./doNotDisturb";
import { useSectionError } from "../settings/useSectionError";
import { t, LOCALE } from "../../i18n";
import { SettingsSection } from "../settings/SettingsSection";

export default function DoNotDisturbSection({ onError }: { onError: (m: string) => void }) {
  const { error, fail, clear } = useSectionError(onError);
  const { state, start, stop } = useDoNotDisturb(fail);
  const [busy, setBusy] = useState(false);

  // One request at a time: a double click would otherwise send two `dnd_set` and flash the state.
  async function send(call: () => Promise<void>) {
    if (busy) return;
    setBusy(true);
    clear();
    try {
      await call();
    } finally {
      setBusy(false);
    }
  }

  return (
    <SettingsSection id="dnd-title" title={t("settings.dnd.title")} error={error}>
      <p className="text-[11px] leading-snug text-faint">{t("settings.dnd.hint")}</p>
      {state.active ? (
        <div className="flex min-h-10 items-center justify-between gap-2 rounded-xl border border-accent/50 bg-accent/10 px-3 py-2 text-xs">
          <span className="flex items-center gap-2 font-medium text-accent-text" role="status">
            <span aria-hidden className="size-2 shrink-0 rounded-full bg-accent" />
            {state.untilMs === null
              ? t("settings.dnd.activeForever")
              : t("settings.dnd.activeUntil", {
                  time: new Date(state.untilMs).toLocaleTimeString(LOCALE, { hour: "2-digit", minute: "2-digit" }),
                })}
          </span>
          <button
            type="button"
            disabled={busy}
            onClick={() => void send(stop)}
            className="canto-hit min-h-7 rounded-lg border border-edge bg-panel px-2.5 text-xs font-medium text-fg transition-colors hover:border-line hover:bg-hover disabled:opacity-40"
          >
            {t("settings.dnd.turnOff")}
          </button>
        </div>
      ) : (
        <div className="flex flex-wrap gap-1.5" role="group" aria-labelledby="dnd-title">
          {DND_CHOICES.map((choice) => (
            <button
              key={choice}
              type="button"
              disabled={busy}
              onClick={() => void send(() => start(choice))}
              className="canto-hit min-h-8 rounded-lg border border-edge bg-ink/40 px-3 text-xs text-fg transition-colors hover:border-accent/60 hover:bg-hover disabled:opacity-40"
            >
              {t(`settings.dnd.${choice}`)}
            </button>
          ))}
        </div>
      )}
    </SettingsSection>
  );
}
