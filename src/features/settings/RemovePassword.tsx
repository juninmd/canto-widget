import { useId, useRef, useState } from "react";
import { api, errText } from "../../lib/api";
import { announcePassword } from "../../lib/passwordless";
import { useToast } from "../../lib/toast";
import { t } from "../../i18n";

/** What is given up is written out before the password is asked, and the current password is what confirms it. */
export default function RemovePassword({ onChanged }: { onChanged: () => void }) {
  const [open, setOpen] = useState(false);
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const notify = useToast();
  const opener = useRef<HTMLButtonElement>(null);
  const field = useRef<HTMLInputElement>(null);
  const warningId = useId();
  const errorId = useId();

  function close() {
    setOpen(false);
    setPassword("");
    setError("");
    // The form unmounts with focus inside it: hand focus back to the button that opened it.
    requestAnimationFrame(() => opener.current?.focus());
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      const { pending } = await api.changePassword(password, null);
      const done = t("settings.noPassword.removed");
      notify({ message: pending ? `${done}; ${t("settings.noPassword.pending")}` : done });
      setPassword("");
      onChanged();
      announcePassword();
    } catch (e) {
      setError(errText(e));
      field.current?.focus();
      field.current?.select();
    } finally {
      setBusy(false);
    }
  }

  if (!open) {
    return (
      <button
        ref={opener}
        type="button"
        onClick={() => setOpen(true)}
        className="canto-hit self-start rounded-lg border border-edge bg-panel px-3 py-1.5 text-xs font-medium text-fg transition-colors hover:border-line hover:bg-hover"
      >
        {t("settings.noPassword.open")}
      </button>
    );
  }

  return (
    <form
      onSubmit={submit}
      onKeyDown={(e) => {
        if (e.key === "Escape" && !busy) {
          e.stopPropagation();
          close();
        }
      }}
      className="flex flex-col gap-2.5 rounded-xl border border-edge bg-ink/40 p-3"
      aria-label={t("settings.noPassword.open")}
    >
      <div id={warningId} className="flex flex-col gap-1.5 text-xs leading-relaxed text-muted">
        <p>{t("settings.noPassword.gain")}</p>
        <p className="text-warn">{t("settings.noPassword.lose")}</p>
        <p>{t("settings.noPassword.cost")}</p>
      </div>
      <input
        autoFocus
        ref={field}
        type="password"
        autoComplete="current-password"
        aria-label={t("settings.password.current")}
        aria-describedby={error ? `${warningId} ${errorId}` : warningId}
        aria-invalid={error !== "" || undefined}
        placeholder={t("settings.password.current")}
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        className="canto-field px-3 py-2 text-sm aria-invalid:border-danger"
      />
      {error && (
        <p id={errorId} role="alert" className="rounded-lg border border-danger/30 bg-danger/10 px-2.5 py-1.5 text-xs text-danger">
          {error}
        </p>
      )}
      <div className="flex gap-2">
        <button
          type="submit"
          disabled={busy || !password}
          className="canto-hit flex-1 rounded-lg bg-accent px-3 py-1.5 text-xs font-semibold text-on-accent disabled:opacity-40"
        >
          {busy ? t("settings.noPassword.removing") : t("settings.noPassword.submit")}
        </button>
        <button
          type="button"
          onClick={close}
          disabled={busy}
          className="canto-hit rounded-lg border border-edge bg-panel px-3 py-1.5 text-xs text-fg transition-colors hover:border-line hover:bg-hover disabled:opacity-40"
        >
          {t("settings.password.cancel")}
        </button>
      </div>
    </form>
  );
}
