import type { AgentAccount, AgentMeter } from "../../lib/api";
import { t } from "../../i18n";
import ConfirmButton from "../../components/ConfirmButton";
import { Panel } from "../../components/Panel";
import { Switch } from "../settings/controls";
import { levelOfUse, meterDetail, meterLabel, shortName } from "./usage";

const BAR = { "": "bg-accent", warn: "bg-warn", danger: "bg-danger" } as const;

function Meter({ meter, now }: { meter: AgentMeter; now: number }) {
  const label = meterLabel(meter);
  const detail = meterDetail(meter, now);
  return (
    <div className="flex flex-col gap-1">
      <div className="flex items-baseline justify-between gap-2 text-[11px]">
        <span className="min-w-0 truncate text-muted">{label}</span>
        {meter.used !== null && <span className="tnum shrink-0 font-semibold text-fg">{Math.round(meter.used)}%</span>}
      </div>
      {meter.used !== null && (
        <div role="meter" aria-label={label} aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(meter.used)} className="h-1.5 overflow-hidden rounded-full bg-edge">
          <div className={`h-full rounded-full ${BAR[levelOfUse(meter.used)]}`} style={{ width: `${meter.used}%` }} />
        </div>
      )}
      {detail && <span className="text-[10.5px] text-faint">{detail}</span>}
    </div>
  );
}

/** Why there is no number, when there is none: a missing bar must not look like an empty plan. */
function whyEmpty(a: AgentAccount): string {
  if (a.error) return a.error;
  if (a.tool === "opencode") return t("agents.none.opencode");
  if (a.own_status_line) return t("agents.none.statusLine");
  return t(a.tool === "claude" ? "agents.none.claude" : "agents.none.reading");
}

type Props = { account: AgentAccount; heard: boolean; busy: boolean; now: number; onShow: (on: boolean) => void; onRemove: () => void };

export default function AccountCard({ account: a, heard, busy, now, onShow, onRemove }: Props) {
  const short = shortName(a);
  return (
    <Panel>
      <div className="flex items-center gap-2">
        <div className="min-w-0 flex-1">
          <h3 className="truncate text-xs font-semibold text-fg">{a.tool_name}</h3>
          <p title={a.place} className="truncate text-[10.5px] text-faint">
            {[a.name, a.place].filter(Boolean).join(" · ")}
          </p>
        </div>
        <Switch checked={a.on} disabled={busy} label={t("agents.pillSwitch", { name: short })} onChange={onShow} />
      </div>
      {a.meters.map((m, i) => (
        <Meter key={`${m.name}${m.minutes}${i}`} meter={m} now={now} />
      ))}
      {a.meters.length === 0 ? (
        <p className={`text-[11px] leading-snug ${a.error ? "text-danger" : "text-muted"}`}>{whyEmpty(a)}</p>
      ) : (
        a.error && <p className="text-[11px] leading-snug text-danger">{t("agents.stale", { error: a.error })}</p>
      )}
      {a.tool === "codex" && a.on && !heard && <p className="text-[11px] leading-snug text-warn">{t("agents.codexTrust")}</p>}
      <div className="flex justify-end">
        <ConfirmButton ask={t("agents.removeAsk")} yes={t("agents.remove")} onConfirm={onRemove} disabled={busy} ariaLabel={t("agents.removeLabel", { name: short })} className="canto-hit min-h-7 rounded-lg px-2 text-[11px] text-muted hover:bg-hover hover:text-danger disabled:opacity-40">
          {t("agents.remove")}
        </ConfirmButton>
      </div>
    </Panel>
  );
}
