import { useState } from "react";
import { api, type AgentSession, type AgentsView } from "../../lib/api";
import { t } from "../../i18n";
import ErrorBanner from "../../components/ErrorBanner";
import { Panel } from "../../components/Panel";
import { timeAgo } from "../../lib/time";
import AccountCard from "./AccountCard";
import AccountForm from "./AccountForm";
import { useAgents } from "./useAgents";

const DOT = { waiting: "bg-warn", done: "bg-accent", working: "bg-ok" } as const;

function Session({ session, view }: { session: AgentSession; view: AgentsView }) {
  const account = view.accounts.find((a) => a.id === session.account);
  return (
    <li className="flex min-h-[30px] items-center gap-2 text-xs">
      <span aria-hidden className={`h-2 w-2 shrink-0 rounded-full ${DOT[session.state]}`} />
      <span className="min-w-0 flex-1">
        <span className="block truncate text-fg">{session.project || t("agents.noProject")}</span>
        <span className="block truncate text-[10.5px] text-faint">{[account?.tool_name, account?.name].filter(Boolean).join(", ")}</span>
      </span>
      <span className={`shrink-0 text-[11px] ${session.state === "waiting" ? "font-semibold text-warn" : "text-muted"}`}>
        {session.state === "done" ? t("agents.state.doneAgo", { ago: timeAgo(session.at) }) : t(`agents.state.${session.state}`)}
      </span>
    </li>
  );
}

/** The accounts the person linked: who is working or waiting now, and how much of each plan is used. */
export default function AccountsPanel() {
  const { view, error, busy, run, load } = useAgents();
  const [adding, setAdding] = useState(false);
  if (!view) return error ? <ErrorBanner message={error} onRetry={() => void load()} busy={busy} /> : null;
  const { accounts, sessions } = view;
  const now = Date.now();
  return (
    <section aria-label={t("agents.accounts")} className="flex flex-col gap-2">
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-xs font-semibold text-fg">{accounts.length === 1 ? t("agents.linkedOne") : accounts.length > 0 ? t("agents.linked", { n: String(accounts.length) }) : t("agents.accounts")}</h2>
        {!adding && (
          <button type="button" onClick={() => setAdding(true)} className="canto-hit min-h-[28px] shrink-0 rounded-lg border border-edge bg-ink/40 px-2.5 text-[11px] font-medium text-muted hover:bg-hover/60 hover:text-fg">
            {t("agents.add")}
          </button>
        )}
      </div>
      {error && (
        <p role="alert" className="break-words text-[11px] leading-snug text-danger">
          {error}
        </p>
      )}
      {adding && <AccountForm busy={busy} run={run} onDone={() => setAdding(false)} />}
      {accounts.length === 0 && !adding && <p className="text-[11px] leading-snug text-muted">{t("agents.accountsIntro")}</p>}
      {accounts.length > 0 && (
        <Panel>
          <h3 className="text-[10px] font-semibold uppercase tracking-[0.08em] text-faint">{t("agents.now")}</h3>
          {sessions.length === 0 ? (
            <p className="text-[11px] text-muted">{t("agents.nowEmpty")}</p>
          ) : (
            <ul className="flex flex-col gap-1">
              {sessions.map((s, i) => (
                <Session key={`${s.account}${s.project}${i}`} session={s} view={view} />
              ))}
            </ul>
          )}
        </Panel>
      )}
      {accounts.map((a) => (
        <AccountCard
          key={a.id}
          account={a}
          heard={sessions.some((s) => s.account === a.id)}
          busy={busy}
          now={now}
          onShow={(on) => void run(() => api.agentsShow(a.id, on))}
          onRemove={() => void run(() => api.agentsRemove(a.id))}
        />
      ))}
    </section>
  );
}
