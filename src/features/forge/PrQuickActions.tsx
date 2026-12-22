import { useEffect, useRef, useState } from "react";
import { api, errText, type ForgeItem, type PrMergeMethod } from "../../lib/api";
import { requestRefresh } from "../../lib/refreshEvent";
import { t, type MessageKey } from "../../i18n";
import type { Forge } from "./forge";
import ForgeMenu from "./ForgeMenu";
import { prBackend } from "./prApi";

const BTN = "canto-hit rounded-md px-1.5 text-[11px] text-muted hover:bg-hover hover:text-fg active:bg-active";
const METHODS: PrMergeMethod[] = ["squash", "merge", "rebase"];

type Action = Parameters<ReturnType<typeof prBackend>["act"]>[0];
/** A step that waits for a yes: nothing that changes who can merge or what is merged runs on the first click. */
type Ask = { kind: "ask"; ask: string; yes: MessageKey; action: Action; done: MessageKey; danger?: boolean };
type Step = Ask | { kind: "busy" } | { kind: "say"; text: string; bad?: boolean } | null;

/** The "⋯" of a PR row: open in the browser, merge, draft/ready and close without opening the PR. Merge, the merge queue and close ask first. */
export default function PrQuickActions({ item, forge }: { item: ForgeItem; forge: Forge }) {
  const [step, setStep] = useState<Step>(null);
  const back = prBackend(forge, item);
  const root = useRef<HTMLSpanElement>(null);
  const seen = useRef(false);

  // Each step swaps the focused control for another: hand focus to the new one so keyboard users are not dropped on the page.
  useEffect(() => {
    if (step?.kind === "busy") return;
    if (step) seen.current = true;
    else if (!seen.current) return;
    root.current?.querySelector<HTMLElement>("button")?.focus();
  }, [step]);

  async function run(action: Action, done: MessageKey) {
    setStep({ kind: "busy" });
    try {
      await back.act(action);
      setStep({ kind: "say", text: t(done) });
      requestRefresh(forge);
    } catch (e) {
      setStep({ kind: "say", text: errText(e), bad: true });
    }
  }

  async function startMerge() {
    setStep({ kind: "busy" });
    try {
      const meta = await back.meta();
      if (meta.state !== "open") return setStep({ kind: "say", text: t(`forge.pr.state.${meta.state}` as MessageKey), bad: true });
      if (meta.draft) return setStep({ kind: "say", text: t("forge.pr.cantMerge.draft"), bad: true });
      if (meta.conflict) return setStep({ kind: "say", text: t("forge.pr.cantMerge.conflict"), bad: true });
      if (meta.queue) return setStep({ kind: "say", text: t("forge.pr.queueWaiting"), bad: true });
      if (meta.queueable) {
        return setStep({ kind: "ask", ask: t("forge.pr.queueAsk", { kind: back.kind }), yes: "forge.pr.queueYes", action: { kind: "enqueue" }, done: "forge.pr.did.queued" });
      }
      const method = METHODS.find((m) => meta.merge_methods.includes(m)) ?? "merge";
      const ask = t("forge.pr.mergeAsk", { kind: back.kind, method: t(`forge.pr.method.${method}` as MessageKey) });
      setStep({ kind: "ask", ask, yes: "forge.pr.mergeYes", action: { kind: "merge", method }, done: "forge.pr.did.merge" });
    } catch (e) {
      setStep({ kind: "say", text: errText(e), bad: true });
    }
  }

  const wrap = (n: React.ReactNode) => <span ref={root} className="contents">{n}</span>;
  if (step?.kind === "busy") return wrap(<span role="status" className="px-1.5 text-[11px] text-muted">…</span>);
  if (step?.kind === "say") {
    return wrap(
      <button type="button" role={step.bad ? "alert" : "status"} onClick={() => setStep(null)} title={t("common.cancel")} className={`${BTN} max-w-[14rem] truncate ${step.bad ? "text-danger" : "text-ok"}`}>
        {step.text}
      </button>,
    );
  }
  if (step) {
    return wrap(
      <span role="group" aria-label={step.ask} className="flex items-center gap-0.5 whitespace-nowrap">
        <button type="button" title={step.ask} className={`${BTN} font-semibold ${step.danger ? "text-danger" : "text-accent-text"}`} onClick={() => void run(step.action, step.done)}>
          {t(step.yes)}
        </button>
        <button type="button" className={BTN} onClick={() => setStep(null)}>
          {t("common.cancel")}
        </button>
      </span>,
    );
  }

  return wrap(
    <ForgeMenu
      label={t("forge.quick.of", { title: item.title })}
      title={t("forge.quick.title")}
      icon={<span aria-hidden="true">⋯</span>}
      className="!h-[24px] !min-w-[24px] !rounded-md !px-1 text-[13px]"
      items={[
        { key: "browser", label: t("forge.quick.browser", { host: back.host }), onSelect: () => void api.openLink(item.url) },
        ...(item.draft
          ? [{ key: "ready", label: t("forge.pr.toReady"), onSelect: () => void run({ kind: "draft", on: false }, "forge.pr.did.ready") }]
          : [
              { key: "merge", label: t("forge.pr.merge"), onSelect: () => void startMerge() },
              { key: "draft", label: t("forge.pr.toDraft"), onSelect: () => void run({ kind: "draft", on: true }, "forge.pr.did.draft") },
            ]),
        { key: "close", label: t("forge.pr.close", { kind: back.kind }), danger: true, divider: true, onSelect: () => setStep({ kind: "ask", ask: t("forge.pr.closeAsk", { kind: back.kind }), yes: "forge.pr.closeYes", action: { kind: "close" }, done: "forge.pr.did.close", danger: true }) },
      ]}
    />,
  );
}
