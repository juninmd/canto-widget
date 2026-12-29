import { useEffect, useRef, useState } from "react";
import { api, errText, type BiometricStatus } from "../lib/api";
import { t } from "../i18n";
import Mascot from "../features/canary/Mascot";

type Props = { exists: boolean; onOpen: (justCreated?: boolean) => void };

export default function Lock({ exists, onOpen }: Props) {
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState("");
  // Which field the error is about; a biometric failure is about neither, so no field is marked invalid.
  const [invalid, setInvalid] = useState<"password" | "confirm" | null>(null);
  const [busy, setBusy] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [bio, setBio] = useState<BiometricStatus | null>(null);
  const [failed, setFailed] = useState(0);
  const passwordField = useRef<HTMLInputElement>(null);
  const confirmField = useRef<HTMLInputElement>(null);

  // After a failure the focus would stay on a disabled button: send it back to the field to retype, already selected.
  function retry(field: HTMLInputElement | null, message: string, which: "password" | "confirm" | null) {
    setError(message);
    setInvalid(which);
    field?.focus();
    field?.select();
  }

  useEffect(() => {
    if (!exists) return;
    void api
      .biometricStatus()
      .then((s) => setBio(s?.available && s.enabled ? s : null))
      .catch(() => setBio(null));
  }, [exists]);

  // Refused attempts since the last access: the owner's only sign that someone tried while they were away.
  useEffect(() => {
    if (!exists) return;
    api.unlockFailedCount().then((n) => setFailed(n ?? 0)).catch(() => setFailed(0));
  }, [exists]);

  async function withBiometrics() {
    setError("");
    setInvalid(null);
    setBusy(true);
    try {
      await api.biometricUnlock();
      onOpen();
    } catch (e) {
      retry(passwordField.current, errText(e), null);
    } finally {
      setBusy(false);
    }
  }

  async function withoutPassword() {
    setError("");
    setInvalid(null);
    setBusy(true);
    try {
      await api.create(null);
      onOpen(true);
    } catch (e) {
      retry(passwordField.current, errText(e), null);
    } finally {
      setBusy(false);
    }
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setInvalid(null);
    if (!exists) {
      const len = [...password].length;
      if (len < 4) return retry(passwordField.current, t("lock.tooShort"), "password");
      if (len > 128) return retry(passwordField.current, t("lock.tooLong"), "password");
    }
    if (!exists && password !== confirm) {
      retry(confirmField.current, t("lock.mismatch"), "confirm");
      return;
    }
    setBusy(true);
    try {
      await (exists ? api.unlock(password) : api.create(password));
      setPassword("");
      setConfirm("");
      onOpen(!exists);
    } catch (e) {
      retry(passwordField.current, errText(e), "password");
      if (exists) void api.unlockFailedCount().then((n) => setFailed(n ?? 0)).catch(() => {});
    } finally {
      setBusy(false);
    }
  }

  return (
    <form
      onSubmit={submit}
      className="flex h-full flex-col justify-center gap-3 px-6 motion-safe:animate-surgir motion-reduce:animate-fade"
    >
      {exists && <Mascot mood="sleep" says="mascot.locked" />}
      <div>
        <h2 className="text-sm font-semibold text-fg">
          {exists ? t("lock.title.locked") : t("lock.title.create")}
        </h2>
        <p className="mt-1 text-xs text-muted">
          {exists
            ? t("lock.hint.locked")
            : t("lock.hint.create")}
        </p>
      </div>
      {exists && failed > 0 && (
        <p role="status" className="text-xs text-warn">
          {t("lock.failedAttempts", { n: failed })}
        </p>
      )}
      <input
        ref={passwordField}
        autoFocus
        type={showPassword ? "text" : "password"}
        aria-label={t("lock.password")}
        aria-invalid={invalid === "password" || undefined}
        aria-describedby={invalid === "password" ? "lock-error" : undefined}
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        placeholder={t("lock.password")}
        className="canto-field px-3 py-2 text-sm"
      />
      {!exists && (
        <input
          ref={confirmField}
          type={showPassword ? "text" : "password"}
          aria-label={t("lock.confirm")}
          aria-invalid={invalid === "confirm" || undefined}
          aria-describedby={invalid === "confirm" ? "lock-error" : undefined}
          value={confirm}
          onChange={(e) => setConfirm(e.target.value)}
          placeholder={t("lock.confirm")}
          className="canto-field px-3 py-2 text-sm"
        />
      )}
      <label className="flex min-h-[24px] items-center gap-2 text-xs text-muted">
        <input
          type="checkbox"
          checked={showPassword}
          onChange={(e) => setShowPassword(e.target.checked)}
          className="canto-box"
        />
        {t("lock.showPassword")}
        {!exists && <span className="ml-auto text-faint">{t("lock.lengthRange")}</span>}
      </label>
      {error && (
        <p id="lock-error" role="alert" className="text-xs text-danger">
          {error}
        </p>
      )}
      {bio && (
        <button
          type="button"
          onClick={() => void withBiometrics()}
          disabled={busy}
          className="rounded-lg border border-accent px-3 py-2 text-sm font-semibold text-fg disabled:opacity-40"
        >
          {t("lock.biometric", { name: bio.name })}
        </button>
      )}
      <button
        type="submit"
        disabled={busy || password.length === 0}
        className="rounded-lg bg-accent px-3 py-2 text-sm font-semibold text-on-accent disabled:opacity-40"
      >
        {busy ? (exists ? t("lock.opening") : t("lock.creating")) : exists ? t("lock.unlock") : t("lock.title.create")}
      </button>
      {!exists && (
        <div className="mt-1 flex flex-col gap-1.5 border-t border-edge/70 pt-3">
          <button
            type="button"
            onClick={() => void withoutPassword()}
            disabled={busy}
            aria-describedby="lock-without"
            className="rounded-lg border border-edge bg-panel px-3 py-2 text-sm font-medium text-fg transition-colors hover:border-line hover:bg-hover disabled:opacity-40"
          >
            {t("lock.without")}
          </button>
          <p id="lock-without" className="text-xs leading-relaxed text-muted">
            {t("lock.withoutHint")}
          </p>
        </div>
      )}
    </form>
  );
}
