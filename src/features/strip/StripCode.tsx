import { useEffect, useState } from "react";
import { api, type StripCode as Code, type StripSnapshot } from "../../lib/api";
import { t } from "../../i18n";

/** Long enough to read "Copiado" before the pill moves on. */
const SAID_MS = 1200;

/** Takes the code off the page once copied, without waiting for the next reading. */
export function useCode(snap: StripSnapshot | null) {
  const [copied, setCopied] = useState<Code | null>(null);
  const [gone, setGone] = useState<Code | null>(null);
  const same = (a: Code | null | undefined, b: Code | null) => !!a && !!b && a.value === b.value && a.at === b.at;
  useEffect(() => {
    if (!copied) return;
    const id = setTimeout(() => {
      setGone(copied);
      setCopied(null);
    }, SAID_MS);
    return () => clearTimeout(id);
  }, [copied]);
  const code = copied ?? (same(snap?.code, gone) ? null : (snap?.code ?? null));
  return {
    snap: snap && { ...snap, code },
    copied: copied !== null,
    copy: () => {
      if (!code || copied) return;
      // Refused (it expired meanwhile): the next reading says what is true.
      void api.gmailCodeCopy().then(() => setCopied(code), () => {});
    },
  };
}

export function CodeValue({ code, privacy }: { code: Code; privacy: boolean }) {
  return <span className={`tnum font-semibold tracking-[0.12em] text-fg ${privacy ? "blur-sm select-none" : ""}`}>{code.value}</span>;
}

export function CopyCode({ code, copied, onCopy, className }: { code: Code; copied: boolean; onCopy: () => void; className: string }) {
  return (
    <button type="button" data-nav onClick={onCopy} aria-label={copied ? undefined : t("strip.copyCodeFrom", { from: code.from })} className={className}>
      {t(copied ? "strip.codeCopied" : "strip.copyCode")}
    </button>
  );
}
