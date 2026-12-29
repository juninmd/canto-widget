import { useId, useRef, useState } from "react";
import { api, errText } from "../../lib/api";
import { announcePassword } from "../../lib/passwordless";
import { useToast } from "../../lib/toast";
import { t } from "../../i18n";

const FIELD = "canto-field px-3 py-2 text-sm aria-invalid:border-danger";
/** Same limits as `vault::MIN_PASSWORD_LEN`/`MAX_PASSWORD_LEN`: checked here only to answer before the round trip. */
const MIN_LENGTH = 4;
const MAX_LENGTH = 128;

/** Collapsed by default: it's a rare action. `creating`: the vault has no password yet, so none is asked for. */
export default function ChangePassword({ onChanged, creating = false }: { onChanged: () => void; creating?: boolean }) {
  const [open, setOpen] = useState(false);
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [confirm, setConfirm] = useState("");
  const [show, setShow] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [invalid, setInvalid] = useState<"" | "current" | "next" | "confirm">("");
  const [caps, setCaps] = useState(false);
  const notify = useToast();
  const opener = useRef<HTMLButtonElement>(null);
  const errorId = useId();
  const title = t(creating ? "settings.noPassword.create" : "settings.password.open");
  const fields = { current: useRef<HTMLInputElement>(null), next: useRef<HTMLInputElement>(null), confirm: useRef<HTMLInputElement>(null) };

  function close() {
    setOpen(false);
    setCurrent("");
    setNext("");
    setConfirm("");
    setError("");
    setInvalid("");
    setCaps(false);
    // The form unmounts with focus inside it: hand focus back to the button that opened it.
    requestAnimationFrame(() => opener.current?.focus());
  }

  function reject(field: "current" | "next" | "confirm", message: string) {
    setError(message);
    setInvalid(field);
    fields[field].current?.focus();
    fields[field].current?.select();
  }

  // Caps Lock turns a correct password into a "wrong" one without any visible clue.
  function trackCaps(e: React.KeyboardEvent<HTMLInputElement>) {
    if (typeof e.getModifierState === "function") setCaps(e.getModifierState("CapsLock"));
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setInvalid("");
    if ([...next].length < MIN_LENGTH) return reject("next", t("lock.tooShort"));
    if ([...next].length > MAX_LENGTH) return reject("next", t("lock.tooLong"));
    if (!creating && next === current) return reject("next", t("settings.password.same"));
    if (next !== confirm) return reject("confirm", t("settings.password.mismatch"));
    setBusy(true);
    try {
      const changed = await api.changePassword(creating ? null : current, next);
      const done = creating
        ? t("settings.noPassword.created")
        : t(changed.biometricDisabled ? "settings.password.changedBiometricOff" : "settings.password.changed");
      notify({ message: changed.pending ? `${done}; ${t("settings.password.pending")}` : done });
      close();
      onChanged();
      if (creating) announcePassword();
    } catch (e) {
      reject(creating ? "next" : "current", errText(e));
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
        {title}
      </button>
    );
  }

  const field = (label: string, autoComplete: string) => ({
    type: show ? "text" : "password",
    autoComplete,
    spellCheck: false,
    "aria-label": label,
    "aria-describedby": error ? errorId : undefined,
    placeholder: label,
    onKeyDown: trackCaps,
    onKeyUp: trackCaps,
    onBlur: () => setCaps(false),
    // Typing again is the fix: the red border would only nag.
    onInput: () => setInvalid(""),
    className: FIELD,
  });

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
      aria-label={title}
    >
      {!creating && <input autoFocus ref={fields.current} {...field(t("settings.password.current"), "current-password")} aria-invalid={invalid === "current" || undefined} value={current} onChange={(e) => setCurrent(e.target.value)} />}
      <input autoFocus={creating} ref={fields.next} {...field(t("settings.password.new"), "new-password")} aria-invalid={invalid === "next" || undefined} value={next} onChange={(e) => setNext(e.target.value)} />
      <input ref={fields.confirm} {...field(t("settings.password.confirm"), "new-password")} aria-invalid={invalid === "confirm" || undefined} value={confirm} onChange={(e) => setConfirm(e.target.value)} />
      <label className="flex min-h-[24px] cursor-pointer items-center gap-2 text-xs text-muted">
        <input type="checkbox" checked={show} onChange={(e) => setShow(e.target.checked)} className="canto-box" />
        {t("settings.password.show")}
        <span className="ml-auto text-faint">{t("lock.lengthRange")}</span>
      </label>
      {caps && (
        <p role="status" className="text-xs text-warn">
          {t("settings.password.capsLock")}
        </p>
      )}
      {error && (
        <p id={errorId} role="alert" className="rounded-lg border border-danger/30 bg-danger/10 px-2.5 py-1.5 text-xs text-danger">
          {error}
        </p>
      )}
      <p className="text-[11px] leading-snug text-faint">
        {t(creating ? "settings.noPassword.createNote" : "settings.password.backupsNote")}
      </p>
      <div className="flex gap-2">
        <button
          type="submit"
          disabled={busy || (!creating && !current) || !next}
          className="canto-hit flex-1 rounded-lg bg-accent px-3 py-1.5 text-xs font-semibold text-on-accent disabled:opacity-40"
        >
          {busy ? t("settings.password.submitting") : creating ? t("settings.noPassword.createSubmit") : t("settings.password.submit")}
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
