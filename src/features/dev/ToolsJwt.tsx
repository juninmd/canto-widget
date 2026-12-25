import { useEffect, useState } from "react";
import { LOCALE, t, type MessageKey } from "../../i18n";
import { Chip, CopyLine, copyText } from "./DevBits";
import { Area, Label, Line, Note, Pre, relative } from "./ToolBits";
import { numberOf, parseExact } from "./jsonText";
import { JWT_ALGS, decodeJwt, expiry, signJwt, verifyJwt } from "./tools";

const SEED = { alg: "HS256", typ: "JWT" };
const CLAIMS = ["sub", "iss", "aud", "name", "roles", "email", "iat", "exp", "nbf"];
const EXPIRES: [string, number][] = [["none", 0], ["1h", 3600], ["1d", 86400], ["30d", 2592000]];

const pretty = (v: unknown) => JSON.stringify(v, null, 2);
const parse = (s: string): object | null => {
  try {
    const v = parseExact(s);
    return v && typeof v === "object" ? v : null;
  } catch {
    return null;
  }
};
const SECONDARY =
  "canto-hit min-h-[28px] self-start rounded-md border border-edge/80 bg-ink/30 px-2.5 text-[11.5px] font-medium text-fg transition-colors hover:bg-hover";
const PRIMARY =
  "canto-hit min-h-[28px] self-start rounded-md border border-accent/45 bg-accent/15 px-3 text-[11.5px] font-semibold text-accent-text transition-colors hover:bg-accent/22";

/** Decode a token and check its signature, or write a header and payload and get a signed one. */
export default function ToolJwt() {
  const [mode, setMode] = useState<"decode" | "encode">("decode");
  const [token, setToken] = useState("");
  const [secret, setSecret] = useState("");
  const [header, setHeader] = useState(pretty(SEED));
  const [payload, setPayload] = useState("{}");
  const [made, setMade] = useState("");
  const [valid, setValid] = useState<boolean | null | undefined>(undefined);

  useEffect(() => {
    let live = true;
    void verifyJwt(token, secret).then((v) => live && setValid(v), () => live && setValid(null));
    return () => void (live = false);
  }, [token, secret]);

  const h = parse(header);
  const p = parse(payload);
  useEffect(() => {
    let live = true;
    if (!h || !p || mode !== "encode") return setMade("");
    void signJwt(h, p, secret).then((v) => live && setMade(v), () => live && setMade(""));
    return () => void (live = false);
  }, [header, payload, secret, mode]); // eslint-disable-line react-hooks/exhaustive-deps

  const jwt = decodeJwt(token);
  const exp = jwt ? expiry(jwt.payload) : null;
  const setAlg = (alg: string) => h && setHeader(pretty({ ...h, alg }));
  const setExpiry = (seconds: number) => {
    if (!p) return;
    const { exp: _drop, ...rest } = p as Record<string, unknown>;
    const now = Math.floor(Date.now() / 1000);
    setPayload(pretty(seconds ? { ...rest, iat: now, exp: now + seconds } : rest));
  };
  const claim = (k: string, v: unknown) => {
    const at = ["iat", "exp", "nbf"].includes(k) ? numberOf(v) : null;
    if (at !== null) return new Date(at * 1000).toLocaleString(LOCALE);
    return typeof v === "object" ? JSON.stringify(v) : String(v);
  };

  return (
    <>
      <div role="group" aria-label={t("dev.tool.jwt")} className="flex shrink-0 gap-1">
        {(["decode", "encode"] as const).map((m) => (
          <Chip key={m} on={mode === m} onClick={() => setMode(m)}>
            {t(`dev.jwt.${m}`)}
          </Chip>
        ))}
      </div>
      {mode === "decode" ? (
        <>
          <Area id="dev-jwt" value={token} onChange={setToken} label={t("dev.jwt.token")} rows={4} />
          {!token.trim() ? null : !jwt ? (
            <Note tone="warn">{t("dev.jwt.invalid")}</Note>
          ) : (
            <>
              <div className="flex flex-wrap items-center gap-1.5">
                <Note>{String(jwt.header.alg)}</Note>
                {jwt.header.alg === "none" && <Note tone="danger">{t("dev.jwt.algNone")}</Note>}
                {exp?.kind === "none" ? (
                  <Note tone="warn">{t("dev.jwt.expNone")}</Note>
                ) : (
                  exp && (
                    <Note tone={exp.kind === "expired" ? "danger" : "ok"}>
                      {t(exp.kind === "expired" ? "dev.jwt.expExpired" : "dev.jwt.expValid", { span: relative(exp.ms) })}
                    </Note>
                  )
                )}
                {valid !== undefined && (
                  <Note tone={valid === null ? "muted" : valid ? "ok" : "danger"}>
                    {valid === null ? t("dev.jwt.unverifiable") : valid ? t("dev.jwt.verified") : t("dev.jwt.mismatch")}
                  </Note>
                )}
              </div>
              <div className="grid shrink-0 gap-3 sm:grid-cols-2">
                <div className="flex min-w-0 flex-col gap-1">
                  <Label>{t("dev.jwt.header")}</Label>
                  <Pre max="max-h-40">{pretty(jwt.header)}</Pre>
                </div>
                <div className="flex min-w-0 flex-col gap-1">
                  <Label>{t("dev.jwt.claims")}</Label>
                  <dl className="grid grid-cols-[auto_1fr] content-start gap-x-3 gap-y-1 rounded-lg border border-edge/70 bg-ink/60 p-2.5 text-[11px]">
                    {Object.entries(jwt.payload).map(([k, v]) => (
                      <div key={k} className="contents">
                        <dt className="text-faint">{CLAIMS.includes(k) ? t(`dev.jwt.claim.${k}` as MessageKey) : k}</dt>
                        <dd className="min-w-0 break-all text-fg">{claim(k, v)}</dd>
                      </div>
                    ))}
                  </dl>
                </div>
              </div>
              <button type="button" onClick={() => copyText(pretty(jwt.payload))} className={SECONDARY}>
                {t("dev.copy")} {t("dev.jwt.payload")}
              </button>
            </>
          )}
          <Line id="dev-jwt-secret" value={secret} onChange={setSecret} label={t("dev.jwt.secret")} />
        </>
      ) : (
        <>
          <div className="grid shrink-0 gap-3 sm:grid-cols-2">
            <div className="flex min-w-0 flex-col gap-1">
              <Area id="dev-jwt-header" value={header} onChange={setHeader} label={t("dev.jwt.header")} rows={5} />
              {!h && header.trim() && <Note tone="danger">{t("dev.jwt.badJson")}</Note>}
            </div>
            <div className="flex min-w-0 flex-col gap-1">
              <Area id="dev-jwt-payload" value={payload} onChange={setPayload} label={t("dev.jwt.payload")} rows={5} />
              {!p && payload.trim() && <Note tone="danger">{t("dev.jwt.badJson")}</Note>}
            </div>
          </div>
          <div className="flex shrink-0 flex-wrap items-center gap-1">
            <span className="mr-1 text-[10.5px] font-semibold uppercase tracking-[0.07em] text-faint">{t("dev.jwt.expire")}</span>
            {EXPIRES.map(([k, s]) => (
              <Chip key={k} on={false} onClick={() => setExpiry(s)}>
                {t(`dev.jwt.exp.${k}` as MessageKey)}
              </Chip>
            ))}
            <span className="flex-1" />
            <select
              aria-label={t("dev.jwt.alg")}
              value={String((h as { alg?: string } | null)?.alg ?? "")}
              onChange={(e) => setAlg(e.target.value)}
              className="canto-select h-7 min-w-0"
            >
              {JWT_ALGS.map((a) => (
                <option key={a}>{a}</option>
              ))}
            </select>
          </div>
          <Line id="dev-jwt-secret-enc" value={secret} onChange={setSecret} label={t("dev.jwt.secret")} />
          <Label>{t("dev.jwt.generated")}</Label>
          {made ? (
            <>
              <CopyLine text={made} />
              <button
                type="button"
                onClick={() => {
                  setToken(made);
                  setMode("decode");
                }}
                className={PRIMARY}
              >
                {t("dev.jwt.open")}
              </button>
            </>
          ) : (
            <Note>{t("dev.jwt.fix")}</Note>
          )}
        </>
      )}
    </>
  );
}
