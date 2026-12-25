import { useEffect, useState } from "react";
import { api, errText, type GmailChoices as Choices } from "../../lib/api";
import { t } from "../../i18n";
import { IS_MOBILE } from "../../lib/platform";

const OPTIONS = [
  { key: "on", title: "gmail.alerts", hint: "gmail.alertsHint" },
  { key: "codes", title: "gmail.codes", hint: "gmail.codesHint" },
] as const;

/** What the app does with new mail on its own; both start off. */
export default function GmailChoices({ onError }: { onError: (message: string) => void }) {
  const [choices, setChoices] = useState<Choices>({ on: false, codes: false });
  useEffect(() => {
    api.gmailAlertsGet().then(setChoices, () => {});
  }, []);

  function change(next: Choices) {
    setChoices(next);
    api.gmailAlertsSet(next).catch((err) => {
      setChoices(choices);
      onError(errText(err));
    });
  }

  // The phone has no pill to show a code on.
  return OPTIONS.filter((o) => o.key === "on" || !IS_MOBILE).map(({ key, title, hint }) => (
    <label key={key} className="wx-glass flex cursor-pointer items-start gap-3 p-3 text-xs">
      <span className="flex-1">
        <span className="block text-fg">{t(title)}</span>
        <span className="mt-0.5 block text-[11px] text-muted">{t(hint)}</span>
      </span>
      <input type="checkbox" checked={choices[key]} onChange={(e) => change({ ...choices, [key]: e.target.checked })} className="mt-0.5 size-4 accent-[var(--color-accent)]" />
    </label>
  ));
}
