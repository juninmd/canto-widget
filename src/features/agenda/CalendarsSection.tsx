import { useEffect, useState, type FormEvent } from "react";
import { listen } from "@tauri-apps/api/event";
import { api, type CalendarFeed } from "../../lib/api";
import { clockOrDay } from "../../lib/clockLabel";
import { t } from "../../i18n";
import { SettingsSection } from "../settings/SettingsSection";
import { Switch } from "../settings/controls";
import { useSectionError } from "../settings/useSectionError";
import { CALENDARS_EVENT } from "./useCalendarsChanged";

const FIELD = "canto-field min-h-8 px-3 py-1.5 text-xs";

const detail = (c: CalendarFeed) => {
  if (c.error) return t("calendars.failed", { error: c.error });
  return c.read_at ? t("calendars.readAt", { host: c.host, time: clockOrDay(c.read_at) }) : c.host;
};

/** Ajustes → Outros calendários: `.ics` addresses followed next to the Google account, read only. */
export default function CalendarsSection({ onError }: { onError: (m: string) => void }) {
  const [list, setList] = useState<CalendarFeed[]>([]);
  const [url, setUrl] = useState("");
  const [name, setName] = useState("");
  const [busy, setBusy] = useState(false);
  const { error, fail, clear } = useSectionError(onError);

  useEffect(() => {
    let alive = true;
    const load = () => void api.calendarsList().then((l) => alive && setList(l ?? []), (e) => alive && fail(e));
    load();
    const off = listen(CALENDARS_EVENT, load).catch(() => () => {});
    return () => {
      alive = false;
      void off.then((fn) => fn());
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function run(change: () => Promise<CalendarFeed[]>): Promise<boolean> {
    setBusy(true);
    clear();
    try {
      setList(await change());
      return true;
    } catch (e) {
      fail(e);
      return false;
    } finally {
      setBusy(false);
    }
  }

  async function add(e: FormEvent) {
    e.preventDefault();
    if (busy || !url.trim()) return;
    // The address stays in the field when it fails, to be fixed instead of pasted again.
    if (await run(() => api.calendarsAdd(url, name))) {
      setUrl("");
      setName("");
    }
  }

  return (
    <SettingsSection title={t("calendars.heading")} error={error}>
      <p className="text-xs text-muted">{t("calendars.intro")}</p>
      {list.length > 0 && (
        <ul className="flex flex-col gap-1">
          {list.map((c) => (
            <li key={c.id} className="flex items-center gap-2 rounded-xl border border-edge bg-ink/40 px-3 py-2 text-xs">
              <span className="min-w-0 flex-1">
                <span className="block truncate font-medium text-fg">{c.name}</span>
                <span className={`block break-words text-[11px] ${c.error ? "text-danger" : "text-faint"}`}>{detail(c)}</span>
              </span>
              <button type="button" disabled={busy} aria-label={t("calendars.removeLabel", { name: c.name })} onClick={() => void run(() => api.calendarsRemove(c.id))} className="canto-hit min-h-7 rounded-lg px-2 text-[11px] text-muted hover:bg-hover hover:text-danger disabled:opacity-40">
                {t("calendars.remove")}
              </button>
              <Switch checked={c.on} disabled={busy} label={t("calendars.showLabel", { name: c.name })} onChange={(on) => void run(() => api.calendarsShow(c.id, on))} />
            </li>
          ))}
        </ul>
      )}
      <form onSubmit={(e) => void add(e)} className="flex flex-col gap-2">
        <input value={url} onChange={(e) => setUrl(e.target.value)} aria-label={t("calendars.url")} placeholder="https://… .ics" autoComplete="off" spellCheck={false} className={FIELD} />
        <div className="flex gap-2">
          <input value={name} onChange={(e) => setName(e.target.value)} aria-label={t("calendars.name")} placeholder={t("calendars.name")} maxLength={60} autoComplete="off" className={`${FIELD} min-w-0 flex-1`} />
          <button type="submit" disabled={busy || !url.trim()} className="canto-hit min-h-8 shrink-0 rounded-lg bg-accent px-3 text-xs font-semibold text-on-accent disabled:opacity-40">
            {busy ? t("calendars.reading") : t("calendars.add")}
          </button>
        </div>
      </form>
    </SettingsSection>
  );
}
