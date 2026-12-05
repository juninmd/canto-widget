import { useEffect, useRef, type CSSProperties, type KeyboardEvent, type WheelEvent } from "react";
import { byProvider, type AlertCardData, type Provider } from "./alertGroups";
import { kindOf, senderName } from "./alerts";
import { summary, TONE } from "./AlertStrip";
import { PROVIDER_COLOR, ProviderLogo, providerName } from "./ProviderMark";
import Avatar from "../agenda/Avatar";
import { ChevronIcon } from "../../components/Icons";
import { t } from "../../i18n";

type Props = {
  cards: AlertCardData[];
  selected: string;
  onSelect: (id: string) => void;
  vertical: boolean;
  collapsed: ReadonlySet<Provider>;
  onToggle: (p: Provider) => void;
};

const ARROW = "grid size-7 shrink-0 place-items-center rounded-md text-muted transition hover:bg-edge hover:text-fg disabled:opacity-30";
const visible0 = (cards: AlertCardData[]) => byProvider(cards).flatMap((g) => g.cards);
const title = (c: AlertCardData) => (c.ref ? c.ref.short : c.head.title);
const sub = (c: AlertCardData) =>
  c.events.length > 1 ? t("alert.timeline.events", { n: c.events.length }) : summary(c.head);

/** Tabs the way browsers group them: a colored chip per origin (logo, name, count) that folds the group, tabs underlined in its color. */
export default function CardStrip({ cards, selected, onSelect, vertical, collapsed, onToggle }: Props) {
  const row = useRef<HTMLDivElement>(null);
  const groups = byProvider(cards);

  useEffect(() => {
    row.current?.querySelector<HTMLElement>(`[data-id="${CSS.escape(selected)}"]`)?.scrollIntoView?.({ block: "nearest", inline: "nearest" });
  }, [selected]);

  const index = Math.max(0, visible0(cards).findIndex((c) => c.id === selected));
  const severe = cards.filter((c) => c.tone === "danger").length;
  const visible = groups.filter((g) => !collapsed.has(g.provider)).flatMap((g) => g.cards);
  const step = (by: number) => {
    const at = visible.findIndex((c) => c.id === selected);
    // A hidden selection starts from the edge it steps away from (previous -> last, next -> first).
    const base = at < 0 ? (by > 0 ? -1 : visible.length) : at;
    const next = visible[(base + by + visible.length) % visible.length];
    if (!next) return;
    onSelect(next.id);
    row.current?.querySelector<HTMLElement>(`[data-id="${CSS.escape(next.id)}"]`)?.focus();
  };
  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const keys = vertical ? ["ArrowUp", "ArrowDown"] : ["ArrowLeft", "ArrowRight"];
    if (!keys.includes(e.key) || visible.length === 0) return;
    e.preventDefault();
    step(e.key === keys[0] ? -1 : 1);
  };
  const onWheel = (e: WheelEvent<HTMLDivElement>) => {
    if (!vertical && row.current && Math.abs(e.deltaY) > Math.abs(e.deltaX)) row.current.scrollLeft += e.deltaY;
  };

  return (
    // Vertical: the list is laid out on top of a box as tall as the card, so twelve tabs scroll instead of stretching it.
    <div data-alert-strip data-vertical={vertical || undefined} className={vertical ? "relative min-h-44 w-36 shrink-0" : "-mx-1 -mt-1 mr-7 flex min-w-0 items-center gap-0.5"}>
      <div className={vertical ? "absolute inset-0 flex flex-col gap-1" : "contents"}>
      {!vertical && (
        <button type="button" onClick={() => step(-1)} aria-label={t("alert.prev")} className={ARROW}>
          <ChevronIcon dir="left" />
        </button>
      )}
    <div
      ref={row}
      role="group"
      aria-label={t("alert.strip")}
      onKeyDown={onKeyDown}
      onWheel={onWheel}
      className={
        vertical
          ? "flex min-h-0 flex-col gap-2 overflow-y-auto overscroll-contain pr-1 [scrollbar-width:thin]"
          : "flex min-w-0 flex-1 items-stretch gap-2 overflow-x-auto p-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      }
    >
      {groups.map(({ provider, cards: list }) => {
        const off = collapsed.has(provider);
        const color = PROVIDER_COLOR[provider];
        return (
          <div
            key={provider}
            data-group={provider}
            style={{ "--gc": color } as CSSProperties}
            className={`flex shrink-0 gap-1 ${vertical ? "flex-col border-l-[3px] pl-1.5" : "items-stretch border-b-[3px] pb-1"}`}
            // The color line under (or beside) the tabs is what ties them to the chip.
          >
            <button
              type="button"
              aria-expanded={!off}
              title={t(off ? "alert.group.expand" : "alert.group.collapse", { name: providerName(provider) })}
              onClick={() => onToggle(provider)}
              style={{ background: color }}
              className="inline-flex h-6 shrink-0 items-center gap-1.5 self-center rounded-lg px-2 text-[10.5px] font-bold text-[#0b0f16] hover:brightness-110"
            >
              <ProviderLogo provider={provider} />
              {providerName(provider)}
              <span className="font-mono font-semibold opacity-70">{list.length}</span>
              <span aria-hidden="true" className="text-[9px] opacity-80">{off ? "▸" : "▾"}</span>
            </button>
            {!off &&
              list.map((c) => {
                const tone = TONE[c.tone];
                const on = c.id === selected;
                return (
                  <button
                    key={c.id}
                    data-id={c.id}
                    type="button"
                    aria-pressed={on}
                    title={c.head.title}
                    onClick={() => onSelect(c.id)}
                    className={`min-w-0 rounded-lg border px-2 py-1 text-left transition ${vertical ? "w-full" : "w-32 shrink-0"} ${tone.card} ${on ? `ring-1 ${tone.ring} ${tone.border}` : "opacity-70 hover:opacity-100"} ${c.open.length === 0 ? "opacity-50" : ""}`}
                  >
                    <span className="flex items-center gap-1.5">
                      {c.head.sender && kindOf(c.head) !== "pr" ? (
                        <Avatar name={senderName(c.head)} email={c.head.sender.login} photo={c.head.sender.avatar} />
                      ) : (
                        <span aria-hidden="true" className={`size-1.5 shrink-0 rounded-full ${tone.dot}`} />
                      )}
                      <span className="truncate text-[11.5px] font-semibold text-fg">{title(c)}</span>
                    </span>
                    <span className="block truncate text-[10.5px] text-muted">{sub(c)}</span>
                  </button>
                );
              })}
          </div>
        );
      })}
    </div>
      {!vertical && (
        <button type="button" onClick={() => step(1)} aria-label={t("alert.next")} className={ARROW}>
          <ChevronIcon dir="right" />
        </button>
      )}
      {severe > 0 && (
        <span className="flex shrink-0 items-center gap-1 rounded-full bg-danger/15 px-1.5 text-[10.5px] font-semibold leading-[18px] text-danger">
          <span aria-hidden="true" className="size-1.5 animate-pulse rounded-full bg-danger" />
          {t("alert.severeCount", { n: severe })}
        </span>
      )}
      <span aria-live="polite" className="shrink-0 px-1 font-mono text-[10.5px] tabular-nums text-faint">
        {t("alert.position", { n: index + 1, total: cards.length })}
      </span>
      </div>
    </div>
  );
}
