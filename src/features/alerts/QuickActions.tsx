import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { api, errText, type AgendaItem, type RsvpAnswer } from "../../lib/api";
import { INVITE_PREFIX } from "./alerts";
import type { PrBackend } from "../forge/prApi";
import type { PrInfo } from "./prInfo";
import { ASK_MS, KEEPS_CARD, NEEDS_CONFIRM, NEEDS_TEXT, pickMethod, quickActionsOf, type QuickId } from "./quickActionsRules";
import { t } from "../../i18n";

type Props = {
  event: AgendaItem;
  back: PrBackend | null;
  info: PrInfo;
  /** The action settled the card: it closes with outcome "done". */
  onDone: () => void;
  onClose: () => void;
  /** Which edge of the button the panel hangs from; a tile at the right edge must not push it out of the window. */
  align?: "left" | "right";
};

const ITEM = "flex h-7 w-full items-center gap-1.5 rounded-md px-2 text-left text-[12px] text-fg transition hover:bg-edge disabled:opacity-50";
const TOP: Record<QuickId, string> = { accept: "text-ok", approve: "text-ok", merge: "text-ok", decline: "text-danger", closePr: "text-danger", maybe: "", changes: "", draft: "", react: "", reply: "", comment: "" };

/** A floating panel over the card: the decisions a pull request or an invite asks for, one click away from the pop-up. */
export default function QuickActions({ event, back, info, onDone, onClose, align = "left" }: Props) {
  const ids = quickActionsOf(event, back !== null);
  const [asking, setAsking] = useState<QuickId | null>(null);
  const [writing, setWriting] = useState<QuickId | null>(null);
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [said, setSaid] = useState("");
  const [failed, setFailed] = useState("");
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const box = useRef<HTMLDivElement>(null);

  const [fit, setFit] = useState({ dx: 0, below: false });

  // The pop-up window clips anything past its edge: slide the panel back inside, and drop it under the button when there is no room above.
  useLayoutEffect(() => {
    const el = box.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    if (r.width === 0) return;
    const m = 8;
    const left = r.left - fit.dx;
    const right = r.right - fit.dx;
    const dx = Math.round(left < m ? m - left : right > window.innerWidth - m ? window.innerWidth - m - right : 0);
    const anchor = el.parentElement?.getBoundingClientRect();
    const below = !!anchor && anchor.top - r.height - 6 < m;
    if (dx !== fit.dx || below !== fit.below) setFit({ dx, below });
  }, [align, writing, said, failed, fit]);

  useEffect(() => () => clearTimeout(timer.current), []);
  useEffect(() => {
    const away = (e: KeyboardEvent) => e.key === "Escape" && (e.stopPropagation(), onClose());
    window.addEventListener("keydown", away, true);
    return () => window.removeEventListener("keydown", away, true);
  }, [onClose]);
  useEffect(() => box.current?.querySelector<HTMLElement>("button, textarea")?.focus(), []);

  const label = (id: QuickId) => t(`alert.qa.${id}`);

  async function perform(id: QuickId, body = "") {
    setBusy(true);
    setFailed("");
    try {
      if (id === "accept" || id === "maybe" || id === "decline") {
        const answer: RsvpAnswer = id === "accept" ? "accepted" : id === "maybe" ? "tentative" : "declined";
        await api.agendaRespond(event.id.slice(INVITE_PREFIX.length), answer);
      } else if (back) {
        if (id === "approve") await back.review("approve", "");
        else if (id === "changes") await back.review(back.canRequestChanges ? "request_changes" : "comment", body);
        else if (id === "comment" || id === "reply") await back.review("comment", body);
        else if (id === "react") await back.act({ kind: "react", target: "pr", emoji: "+1" });
        else if (id === "merge") await back.act({ kind: "merge", method: pickMethod(info.meta?.merge_methods ?? []) });
        else if (id === "draft") await back.act({ kind: "draft", on: true });
        else if (id === "closePr") await back.act({ kind: "close" });
      }
      setSaid(t("alert.qa.done", { action: label(id) }));
      setWriting(null);
      setText("");
      if (!KEEPS_CARD.has(id)) onDone();
    } catch (e) {
      setFailed(t("alert.qa.failed", { error: errText(e) }));
    } finally {
      setBusy(false);
    }
  }

  function pick(id: QuickId) {
    clearTimeout(timer.current);
    if (NEEDS_TEXT.has(id)) {
      setAsking(null);
      setWriting(writing === id ? null : id);
      return;
    }
    if (NEEDS_CONFIRM.has(id) && asking !== id) {
      setAsking(id);
      timer.current = setTimeout(() => setAsking(null), ASK_MS);
      return;
    }
    setAsking(null);
    void perform(id);
  }

  if (ids.length === 0) return null;
  const phrases = [t("alert.reply.q1"), t("alert.reply.q2"), t("alert.reply.q3")];
  return (
    <div
      ref={box}
      role="dialog"
      aria-label={t("alert.qa")}
      data-quick-actions
      style={fit.dx ? { transform: `translateX(${fit.dx}px)` } : undefined}
      className={`absolute ${fit.below ? "top-full mt-1.5 before:-top-2" : "bottom-full mb-1.5 before:-bottom-2"} ${align === "right" ? "right-0" : "left-0"} z-30 before:absolute before:inset-x-0 before:h-2 before:content-[''] grid w-60 gap-0.5 rounded-xl border border-line/60 bg-panel p-1.5 shadow-2xl`}
    >
      <p className="px-2 pb-0.5 text-[10px] font-semibold uppercase tracking-widest text-faint">{t("alert.qa")}</p>
      {ids.map((id) => (
        <button key={id} type="button" disabled={busy} onClick={() => pick(id)} className={`${ITEM} ${TOP[id]} ${asking === id ? "bg-danger/15 font-semibold" : ""}`}>
          {asking === id ? t("alert.qa.confirm", { action: label(id) }) : label(id)}
        </button>
      ))}
      {writing && (
        <div className="grid gap-1 px-1 pt-1">
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            aria-label={t("alert.reply.label")}
            placeholder={writing === "reply" && event.sender ? t("alert.reply.toMention", { login: event.sender.login }) : t("alert.reply.onPr")}
            className="canto-field min-h-16 resize-y px-2 py-1 text-xs"
          />
          <div className="flex flex-wrap gap-1">
            {phrases.map((p) => (
              <button key={p} type="button" onClick={() => setText(p)} className="rounded-full bg-edge px-2 py-0.5 text-[11px] text-muted hover:text-fg">
                {p}
              </button>
            ))}
          </div>
          <button type="button" disabled={busy || !text.trim()} onClick={() => void perform(writing, text.trim())} className="h-7 rounded-md bg-accent px-2 text-[12px] font-semibold text-on-accent disabled:opacity-50">
            {t("alert.reply.send")}
          </button>
        </div>
      )}
      {said && (
        <p role="status" className="m-0 px-2 text-[11px] text-ok">
          {said}
        </p>
      )}
      {failed && (
        <p role="alert" className="m-0 px-2 text-[11px] text-danger">
          {failed}
        </p>
      )}
    </div>
  );
}
