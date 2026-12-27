import type { AgentAccount, AgentSession, AgentsView } from "../../lib/api";
import { t } from "../../i18n";
import { timeAgo } from "../../lib/time";
import UsageRing from "../agents/UsageRing";
import { closest, levelOfUse, meterLabel, shortName, topMeter, USE_TEXT, type AgentNotice } from "../agents/usage";
import { shortTitle } from "./stripModel";

const blur = (privacy: boolean) => (privacy ? "blur-sm select-none" : "");

/** The account closest to its limit, after the clock on a calm pill. */
export function AgentsCalm({ view }: { view: AgentsView | null | undefined }) {
  const top = closest(view);
  if (!top) return null;
  const level = levelOfUse(top.used);
  return (
    <span className="ml-2 flex items-center gap-1.5 border-l border-edge pl-2.5">
      <UsageRing used={top.used} />
      <span className={`tnum font-semibold ${level ? USE_TEXT[level] : "text-fg"}`}>{Math.round(top.used)}%</span>
      <span className="text-muted">{shortTitle(shortName(top.account), 20)}</span>
    </span>
  );
}

export function AgentsNotice({ notice, privacy }: { notice: AgentNotice; privacy: boolean }) {
  const waiting = notice.state === "waiting";
  const many = notice.count > 1;
  const project = shortTitle(notice.project || t("agents.noProject"), 26);
  return (
    <>
      <span aria-hidden className={`h-2 w-2 shrink-0 rounded-full ${waiting ? "bg-warn" : "bg-accent"}`} />
      <span className={`font-semibold text-fg ${many ? "" : blur(privacy)}`}>
        {many ? t(waiting ? "strip.agents.waitingMany" : "strip.agents.doneMany", { n: String(notice.count) }) : t(waiting ? "strip.agents.waiting" : "strip.agents.done", { project })}
      </span>
      <span className="text-muted">{shortTitle(notice.who, 28)}</span>
    </>
  );
}

function Account({ account }: { account: AgentAccount }) {
  const top = topMeter(account);
  return (
    <li className="flex min-h-[26px] items-center gap-2 px-2 text-xs">
      <span className="grid w-9 shrink-0 place-items-center">{top ? <UsageRing used={top.used} size={18} /> : <span aria-hidden className="h-2 w-2 rounded-full bg-edge" />}</span>
      <span className="min-w-0 flex-1 truncate text-fg">
        {account.tool_name} <span className="text-[11px] text-muted">{account.name}</span>
      </span>
      <span className="tnum max-w-[150px] shrink-0 truncate text-[11px] text-muted">
        {top ? (
          <>
            <span className={`font-semibold ${USE_TEXT[levelOfUse(top.used)]}`}>{Math.round(top.used)}%</span> · {meterLabel(top)}
          </>
        ) : (
          t("strip.agents.onlyNotices")
        )}
      </span>
    </li>
  );
}

/** What the pill has room for; the tab has the rest. */
const SESSIONS_MAX = 4;

function Session({ session, account, privacy }: { session: AgentSession; account?: AgentAccount; privacy: boolean }) {
  const waiting = session.state === "waiting";
  return (
    <li className="flex min-h-[26px] items-center gap-2 px-2 text-xs">
      <span className="grid w-9 shrink-0 place-items-center">
        <span aria-hidden className={`h-2 w-2 rounded-full ${waiting ? "bg-warn" : session.state === "done" ? "bg-accent" : "bg-ok"}`} />
      </span>
      <span className="min-w-0 flex-1 truncate text-fg">
        <span className={blur(privacy)}>{session.project || t("agents.noProject")}</span> <span className="text-[11px] text-muted">{account && shortName(account)}</span>
      </span>
      <span className={`shrink-0 text-[11px] ${waiting ? "font-semibold text-warn" : "text-muted"}`}>
        {session.state === "done" ? t("agents.state.doneAgo", { ago: timeAgo(session.at) }) : t(`agents.state.${session.state}`)}
      </span>
    </li>
  );
}

/** The section of the open pill; its title opens the Agentes tab. */
export function AgentsDay({ view, privacy, onOpen }: { view: AgentsView; privacy: boolean; onOpen: () => void }) {
  return (
    <section className="border-t border-edge pt-1" aria-label={t("strip.agents.title")}>
      <button type="button" data-nav onClick={onOpen} className="min-h-[24px] rounded-md px-2 text-[11px] font-semibold text-muted hover:bg-fg/5 hover:text-fg">
        {t("strip.agents.title")}
      </button>
      <ul className="flex flex-col">
        {view.accounts.map((a) => (
          <Account key={a.id} account={a} />
        ))}
        {view.sessions.slice(0, SESSIONS_MAX).map((s, i) => (
          <Session key={`${s.account}${s.project}${i}`} session={s} account={view.accounts.find((a) => a.id === s.account)} privacy={privacy} />
        ))}
      </ul>
    </section>
  );
}
