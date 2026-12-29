import { useEffect, useMemo, useRef, useState } from "react";
import type { AlertCardData } from "./alertGroups";
import { byProvider, splitStack, STACK_CAP } from "./alertGroups";
import { INVITE_PREFIX, kindOf, senderName } from "./alerts";
import { summary, TONE } from "./AlertStrip";
import { ProviderLogo, PROVIDER_COLOR, providerName, Watermark } from "./ProviderMark";
import { barStyle } from "./autoClose";
import AlertActions from "./AlertActions";
import CardBody from "./CardBody";
import { NoteButton, useMeetingPrep } from "./meetingPrep";
import QuickMenu from "./QuickMenu";
import { usePrInfo } from "./prInfo";
import Avatar from "../agenda/Avatar";
import { CrossIcon } from "../../components/Icons";
import { timeAgo } from "../../lib/time";
import { t } from "../../i18n";
import { api, type AgendaItem, type AlertOutcome } from "../../lib/api";

type Props = {
  cards: AlertCardData[];
  layout: "h" | "v";
  left: Record<string, number>;
  autoClose: boolean;
  onClose: (card: AlertCardData, outcome?: AlertOutcome) => void;
  onCloseAll: () => void;
  onCompleted?: () => void;
  onOpenModels?: () => void;
  onOpenNotes?: () => void;
};

const label = (c: AlertCardData) => (c.ref ? c.ref.short : c.head.title);

const MINI_PRIMARY = "inline-flex h-8 shrink-0 items-center whitespace-nowrap rounded-lg bg-accent px-2.5 text-[12.5px] font-semibold text-on-accent transition hover:brightness-110";

/** The one button that matters on a small card: open the PR, join the Meet, or accept the invite. */
function MiniPrimary({ event, onClose, onFail }: { event: AgendaItem; onClose: (o?: AlertOutcome) => void; onFail: (msg: string) => void }) {
  const kind = kindOf(event);
  const run = (go: () => Promise<unknown>) => () => void go().then(() => onClose("done"), (e) => onFail(String(e)));
  if (kind === "invite") return <button type="button" className={MINI_PRIMARY} onClick={run(() => api.agendaRespond(event.id.slice(INVITE_PREFIX.length), "accepted"))}>{t("alert.invite.accept")}</button>;
  if (kind === "meeting" && event.meet) return <button type="button" className={MINI_PRIMARY} onClick={run(() => api.openLink(event.meet))}>{t("alert.joinMeet")}</button>;
  if ((kind === "pr" || kind === "mention") && event.link) return <button type="button" className={MINI_PRIMARY} onClick={run(() => api.openLink(event.link))}>{t(kind === "pr" ? "alert.openPr" : "alert.openMention")}</button>;
  return null;
}

function Mini({ card, tiles, left, autoClose, open, onToggle, onClose }: { card: AlertCardData; tiles: boolean; left?: number; autoClose: boolean; open: boolean; onToggle: () => void; onClose: (o?: AlertOutcome) => void }) {
  const tone = TONE[card.tone];
  const info = usePrInfo(open ? card : null);
  const [failed, setFailed] = useState("");
  const e = card.head;
  const kind = kindOf(e);
  return (
    <div data-mini={card.id} className={`relative isolate flex min-w-0 flex-col gap-1.5 overflow-hidden rounded-xl border p-2 ${tone.card}`} style={{ borderLeft: `3px solid ${PROVIDER_COLOR[card.provider]}` }}>
      <Watermark provider={card.provider} />
      <div className={`flex min-w-0 gap-2 ${tiles ? "flex-col" : "items-center"}`}>
        <button type="button" aria-expanded={open} onClick={onToggle} className="flex min-w-0 flex-1 items-center gap-2 text-left">
          {e.sender && kind !== "pr" ? <Avatar name={senderName(e)} email={e.sender.login} photo={e.sender.avatar} size="md" /> : <span aria-hidden="true" className={`size-2 shrink-0 rounded-full ${tone.dot}`} />}
          <span className="min-w-0">
            <b className={`block text-[12.5px] font-semibold text-fg ${tiles ? "line-clamp-2" : "truncate"}`}>{label(card)} · {summary(e)}</b>
            <small className="block truncate text-[11px] text-muted">{card.events.length > 1 ? t("alert.timeline.events", { n: card.events.length }) : [e.sender ? senderName(e) : "", e.start ? timeAgo(e.start) : ""].filter(Boolean).join(" · ")}</small>
          </span>
        </button>
        <div className="flex shrink-0 items-center gap-1">
          <MiniPrimary event={e} onClose={onClose} onFail={setFailed} />
          <QuickMenu card={card} info={info} compact onDone={() => onClose("done")} />
          <button type="button" onClick={() => onClose()} aria-label={t("alert.close")} className="grid size-8 place-items-center rounded-lg text-faint hover:bg-edge hover:text-fg">
            <CrossIcon />
          </button>
        </div>
      </div>
      {failed && <span role="alert" title={failed} className="truncate text-[11px] text-danger">{failed}</span>}
      {autoClose && <span aria-hidden="true" style={barStyle(left)} className="absolute inset-x-0 bottom-0 h-0.5 origin-left bg-accent transition-transform duration-200 ease-linear" />}
    </div>
  );
}

/** The alternative layout: at most three cards that need a person, news in a tray, settled alerts removed by themselves. */
export default function AlertStack({ cards, layout, left, autoClose, onClose, onCloseAll, onCompleted, onOpenModels, onOpenNotes }: Props) {
  const { shown, queued, info } = useMemo(() => splitStack(cards), [cards]);
  const [open, setOpen] = useState<string | null>(null);
  const [tray, setTray] = useState(false);
  const [notes, setNotes] = useState<string[]>([]);
  const removed = useRef(new Set<string>());
  const tiles = layout === "h";

  // Events a newer one settled leave on their own, with a line saying what was removed, so nothing vanishes silently.
  useEffect(() => {
    cards.forEach((c) => {
      const settled = c.events.filter((e) => !c.open.includes(e) && !removed.current.has(e.id));
      if (settled.length === 0) return;
      settled.forEach((e) => removed.current.add(e.id));
      setNotes((n) => [...n, t("alert.stack.removed", { pr: label(c), kind: summary(c.events[0]!) })]);
      onClose({ ...c, events: settled }, "done");
    });
  }, [cards, onClose]);

  const hasAny = shown.length + queued.length + info.length > 0;
  const openCard = cards.find((c) => c.id === open) ?? null;
  const rows = tiles ? "grid grid-cols-[repeat(auto-fit,minmax(150px,1fr))] gap-1.5" : "grid gap-1.5";
  const detail = openCard && (
    <div data-stack-detail className="grid max-h-[420px] min-w-0 [--read-l:.5rem] [--read-r:.5rem] gap-2 rounded-xl border border-edge bg-ink/60 p-2">
      <DetailOf card={openCard} onClose={onClose} onCompleted={onCompleted} onOpenModels={onOpenModels} onOpenNotes={onOpenNotes} />
    </div>
  );

  return (
    <div className="grid min-w-0 gap-1.5 pr-7">
      {notes.map((n, i) => (
        <p key={`${n}${i}`} role="status" className="m-0 flex items-center gap-2 rounded-lg bg-ok/10 px-2 py-1 text-[11.5px] text-ok">
          <span className="min-w-0 flex-1 truncate">{n}</span>
          <button type="button" aria-label={t("alert.close")} onClick={() => setNotes((all) => all.filter((_, j) => j !== i))}>
            <CrossIcon />
          </button>
        </p>
      ))}
      <div className={rows}>
        {shown.map((c) => (
          <Mini key={c.id} card={c} tiles={tiles} left={left[c.id]} autoClose={autoClose} open={open === c.id} onToggle={() => setOpen(open === c.id ? null : c.id)} onClose={(o) => onClose(c, o)} />
        ))}
      </div>
      {detail}
      {tray && (
        <section aria-label={t("alert.tray")} data-tray className="grid gap-1 rounded-xl border border-edge bg-panel p-2">
          <p className="m-0 flex justify-between text-[10px] font-semibold uppercase tracking-widest text-faint">
            <span>{t("alert.tray")}</span>
            <span className="font-mono">{info.length}</span>
          </p>
          {info.length === 0 && <p className="m-0 text-xs text-faint">{t("alert.tray.empty")}</p>}
          {info.map((c) => (
            <button key={c.id} type="button" onClick={() => setOpen(open === c.id ? null : c.id)} className="flex items-center gap-2 rounded-md px-1 py-0.5 text-left text-xs hover:bg-edge">
              <ProviderLogo provider={c.provider} />
              <span className="min-w-0 flex-1 truncate">
                <b className="font-semibold">{label(c)}</b> · {summary(c.head)}
              </span>
              {c.head.start && <time className="font-mono text-[10.5px] text-faint">{timeAgo(c.head.start)}</time>}
            </button>
          ))}
        </section>
      )}
      <div className="flex items-center gap-2 text-xs text-muted">
        {queued.length > 0 && <b className="font-semibold text-fg">{t("alert.stack.queued", { n: queued.length })}</b>}
        {(info.length > 0 || tray) && (
          <button type="button" aria-expanded={tray} onClick={() => setTray(!tray)} className="rounded-md px-1.5 py-0.5 hover:bg-edge hover:text-fg">
            {t("alert.tray.count", { n: info.length })} {tray ? "▴" : "▾"}
          </button>
        )}
        <span className="flex-1" />
        {hasAny && (
          <button type="button" onClick={onCloseAll} className="inline-flex h-8 items-center gap-1 rounded-lg bg-edge px-2 text-[13px] text-fg hover:brightness-125">
            <CrossIcon />
            {t("alert.closeAll")} <span className="font-mono text-[11px] text-muted">{shown.length + queued.length + info.length}</span>
          </button>
        )}
      </div>
      {byProvider(shown).length > 1 && <span hidden data-providers={byProvider(shown).map((g) => providerName(g.provider)).join(",")} data-cap={STACK_CAP} />}
    </div>
  );
}

function DetailOf({ card, onClose, onCompleted, onOpenModels, onOpenNotes }: { card: AlertCardData } & Pick<Props, "onClose" | "onCompleted" | "onOpenModels" | "onOpenNotes">) {
  const info = usePrInfo(card);
  const prep = useMeetingPrep(kindOf(card.head) === "meeting" ? card.head : null);
  return (
    <>
      <CardBody card={card} info={info} prep={prep} onOpenNotes={onOpenNotes} />
      <AlertActions event={card.head} onDismiss={(o) => onClose(card, o)} onHide={() => onClose(card)} hideClose onCompleted={onCompleted} onOpenModels={onOpenModels} extra={<NoteButton prep={prep} crowded={false} onOpenNotes={onOpenNotes} />} />
    </>
  );
}
