import { useEffect, useState } from "react";
import { LOCALE, t } from "../../i18n";
import { CopyLine, copyText } from "./DevBits";
import { Area, Label, Line, Note, relative } from "./ToolBits";
import { digests, lineDiff, parseInstant, randomSecret, randomUuids, testRegex } from "./tools";

const SMALL =
  "canto-hit min-h-[26px] shrink-0 rounded-md border border-edge/80 bg-ink/30 px-2 text-[11px] font-medium text-muted transition-colors hover:bg-hover hover:text-fg";

export function ToolUuid() {
  const [ids, setIds] = useState<string[]>([]);
  const [secret, setSecret] = useState<{ hex: string; base64: string } | null>(null);
  return (
    <>
      <div className="flex shrink-0 items-center gap-2">
        <Label>{t("dev.uuid.title")}</Label>
        <span className="flex-1" />
        <button type="button" onClick={() => setIds(randomUuids(5))} className={SMALL}>
          {t(ids.length ? "dev.uuid.again" : "dev.uuid.make")}
        </button>
        <button type="button" disabled={ids.length === 0} onClick={() => ids.length > 0 && copyText(ids.join("\n"))} className={`${SMALL} disabled:cursor-default disabled:opacity-40`}>
          {t("dev.uuid.copyAll")}
        </button>
      </div>
      {ids.length === 0 ? (
        <Note>{t("dev.uuid.empty")}</Note>
      ) : (
        ids.map((id) => <CopyLine key={id} text={id} />)
      )}
      <div className="flex shrink-0 items-center gap-2 pt-1">
        <Label>{t("dev.uuid.secret")}</Label>
        <span className="flex-1" />
        <button type="button" onClick={() => setSecret(randomSecret())} className={SMALL}>
          {t(secret ? "dev.uuid.again" : "dev.uuid.make")}
        </button>
      </div>
      {secret && (
        <>
          <Label>{t("dev.uuid.hex")}</Label>
          <CopyLine text={secret.hex} />
          <Label>{t("dev.uuid.b64")}</Label>
          <CopyLine text={secret.base64} />
        </>
      )}
      <p className="text-[11px] leading-snug text-faint">{t("dev.uuid.note")}</p>
    </>
  );
}

export function ToolHash() {
  const [text, setText] = useState("");
  const [key, setKey] = useState("");
  const [rows, setRows] = useState<[string, string][]>([]);
  useEffect(() => {
    let live = true;
    if (text) void digests(text, key).then((r) => live && setRows(r));
    else setRows([]);
    return () => void (live = false);
  }, [text, key]);
  return (
    <>
      <Area id="dev-hash" value={text} onChange={setText} label={t("dev.hash.input")} rows={3} />
      <Line id="dev-hash-key" value={key} onChange={setKey} label={t("dev.hash.key")} />
      {rows.map(([alg, hex]) => (
        <div key={alg} className="flex shrink-0 flex-col gap-1">
          <Label>{alg}</Label>
          <CopyLine text={hex} />
        </div>
      ))}
    </>
  );
}

export function ToolTime() {
  const [text, setText] = useState("");
  const ms = parseInstant(text);
  const shift = (by: number) => ms !== null && setText(String(Math.floor((ms + by) / 1000)));
  return (
    <>
      <Line id="dev-time" value={text} onChange={setText} label={t("dev.time.input")} placeholder="1762000000 · 2026-11-12T21:00:00Z" />
      <div className="flex shrink-0 flex-wrap gap-1">
        <button type="button" onClick={() => setText(String(Math.floor(Date.now() / 1000)))} className={SMALL}>
          {t("dev.time.now")}
        </button>
        <button type="button" onClick={() => shift(3_600_000)} className={SMALL}>
          {t("dev.time.plus1h")}
        </button>
        <button type="button" onClick={() => shift(86_400_000)} className={SMALL}>
          {t("dev.time.plus1d")}
        </button>
        <button type="button" onClick={() => shift(-86_400_000)} className={SMALL}>
          {t("dev.time.minus1d")}
        </button>
      </div>
      {!text.trim() ? null : ms === null ? (
        <Note tone="warn">{t("dev.time.invalid")}</Note>
      ) : (
        <>
          <div className="flex flex-wrap gap-1.5">
            <Note>{/^-?\d+(\.\d+)?$/.test(text.trim()) ? t(Math.abs(Number(text)) > 1e11 ? "dev.time.millis" : "dev.time.seconds") : ""}</Note>
            <Note tone={ms < Date.now() ? "warn" : "ok"}>{relative(ms - Date.now())}</Note>
          </div>
          <Label>{t("dev.time.iso")}</Label>
          <CopyLine text={new Date(ms).toISOString()} />
          <Label>{t("dev.time.local")}</Label>
          <CopyLine text={new Date(ms).toLocaleString(LOCALE, { dateStyle: "full", timeStyle: "medium" })} />
          <Label>{t("dev.time.unixS")}</Label>
          <CopyLine text={String(Math.floor(ms / 1000))} />
          <Label>{t("dev.time.unixMs")}</Label>
          <CopyLine text={String(ms)} />
        </>
      )}
    </>
  );
}

export function ToolRegex() {
  const [pattern, setPattern] = useState("");
  const [flags, setFlags] = useState("g");
  const [text, setText] = useState("");
  const r = testRegex(pattern, flags, text);
  return (
    <>
      <div className="grid shrink-0 grid-cols-[1fr_64px] gap-2">
        <Line id="dev-re" value={pattern} onChange={setPattern} label={t("dev.re.pattern")} />
        <Line id="dev-re-flags" value={flags} onChange={setFlags} label={t("dev.re.flags")} />
      </div>
      <Area id="dev-re-text" value={text} onChange={setText} label={t("dev.re.text")} rows={3} />
      {!pattern ? null : "error" in r ? (
        <Note tone="danger">{t("dev.re.invalid", { msg: r.error })}</Note>
      ) : (
        <>
          <Note tone={r.matches.length ? "ok" : "warn"}>{t("dev.re.matches", { n: r.matches.length })}</Note>
          <p className="max-h-40 shrink-0 overflow-auto rounded-lg border border-edge/70 bg-ink/60 p-2.5 font-mono text-[11.5px] leading-relaxed break-all whitespace-pre-wrap text-fg">
            {r.pieces.map((p, i) => (p.hit ? <mark key={i} className="rounded-sm bg-accent/30 text-fg">{p.text}</mark> : <span key={i}>{p.text}</span>))}
          </p>
          {r.matches.length > 0 && (
            <ul className="flex flex-col gap-1">
              {r.matches.slice(0, 8).map((m, i) => (
                <li key={`${i}-${m.text}`} className="rounded-lg border border-edge/60 bg-ink/35 px-2.5 py-1.5 font-mono text-[11px]">
                  <span className="text-fg">{m.text}</span>
                  {m.groups.length > 0 && (
                    <span className="ml-2 text-faint">{m.groups.map((g, j) => `${t("dev.re.group", { n: j + 1 })}=${g}`).join("  ")}</span>
                  )}
                </li>
              ))}
            </ul>
          )}
        </>
      )}
    </>
  );
}

export function ToolDiff() {
  const [a, setA] = useState("");
  const [b, setB] = useState("");
  const d = lineDiff(a, b);
  const add = d?.filter((l) => l.op === "+").length ?? 0;
  const del = d?.filter((l) => l.op === "-").length ?? 0;
  return (
    <>
      <Area id="dev-diff-a" value={a} onChange={setA} label={t("dev.diff.a")} rows={3} />
      <Area id="dev-diff-b" value={b} onChange={setB} label={t("dev.diff.b")} rows={3} />
      {!a && !b ? null : !d ? (
        <Note tone="warn">{t("dev.diff.tooBig")}</Note>
      ) : (
        <>
          <div className="flex items-center gap-3 text-[11.5px] font-semibold tabular-nums">
            <span className="rounded-md bg-ok/10 px-1.5 py-0.5 text-ok">+{add}</span>
            <span className="rounded-md bg-danger/10 px-1.5 py-0.5 text-danger">−{del}</span>
            {!add && !del && <span className="font-medium text-muted">{t("dev.diff.same")}</span>}
          </div>
          <div className="max-h-52 shrink-0 overflow-auto rounded-lg border border-edge/70 bg-ink/60 p-2.5 font-mono text-[11px] leading-relaxed">
            {d.map((l, i) => (
              <div
                key={`${i}-${l.op}-${l.text}`}
                className={`whitespace-pre-wrap break-all ${
                  l.op === "+" ? "bg-ok/10 text-ok" : l.op === "-" ? "bg-danger/10 text-danger" : "text-faint"
                }`}
              >
                {l.op} {l.text}
              </div>
            ))}
          </div>
        </>
      )}
    </>
  );
}
