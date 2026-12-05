import { forwardRef, useState, type ReactNode } from "react";
import { emit } from "@tauri-apps/api/event";
import { api, errText, type AgendaItem, type AlertOutcome, type RsvpAnswer } from "../../lib/api";
import { INVITE_PREFIX, kindOf, STATUS_PREFIX, SYSTEM_PREFIX, WEATHER_PREFIX } from "./alerts";
import { TASK_PREFIX } from "./reminders";
import { t } from "../../i18n";
import SnoozeButton from "./SnoozeButton";
import { OPEN_TAB_EVENT } from "./alertEvents";
import { BellOffIcon, CalendarIcon, CheckIcon, CrossIcon, ForecastIcon, LinkIcon, PullIcon, PulseIcon, VideoIcon } from "../../components/Icons";

type Props = {
  event: AgendaItem;
  onDismiss: (outcome?: AlertOutcome) => void;
  /** Leaves the overlay without telling Rust, for when Rust already dropped the alert (a snooze). */
  onHide: () => void;
  /** Every alert leaves at once; with it a visible "fechar todos" joins the row. */
  onCloseAll?: () => void;
  /** How many alerts "fechar todos" takes with it. */
  count?: number;
  /** The pop-up has its own ✕ in the corner, so the row drops the "fechar" button. */
  hideClose?: boolean;
  onCompleted?: () => void;
  onOpenModels?: () => void;
  /** More buttons for the row, after the kind's own (quick actions, "dispensar PR"). */
  extra?: ReactNode;
  /** A narrow card lets the row break onto a second line instead of cutting its last button. */
};

const PRIMARY =
  "inline-flex h-8 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg bg-accent px-2.5 text-[13px] font-semibold text-on-accent shadow-md shadow-accent/30 transition hover:-translate-y-px hover:brightness-110 active:translate-y-0 active:scale-[.97]";
const SECONDARY =
  "inline-flex h-8 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border border-line/60 bg-edge px-3 text-[13px] text-fg transition hover:-translate-y-px hover:brightness-125 active:translate-y-0 active:scale-[.97]";

/** Buttons change with the kind of alert: only calendar events and tasks can be snoozed, only services muted. */
const AlertActions = forwardRef<HTMLButtonElement, Props>(function AlertActions(
  { event, onDismiss, onHide, onCloseAll, count, hideClose, onCompleted, onOpenModels, extra },
  primary,
) {
  const kind = kindOf(event);
  const [answering, setAnswering] = useState(false);
  const [failed, setFailed] = useState("");
  const answer = (a: RsvpAnswer) => {
    setAnswering(true);
    setFailed("");
    api.agendaRespond(event.id.slice(INVITE_PREFIX.length), a).then(
      () => onDismiss("done"),
      (e) => {
        setFailed(errText(e));
        setAnswering(false);
      },
    );
  };
  const open = (url: string) => () => void api.openLink(url);
  const snooze = (minutes: number) => void api.alertSnooze(event.id, minutes).then(onHide, () => onDismiss());
  const mute = async () => {
    setFailed("");
    try {
      if (kind === "weather") {
        const on = await api.weatherAlertsGet();
        await api.weatherAlertsSet(on.filter((k) => k !== event.id.slice(WEATHER_PREFIX.length)));
      } else if (kind === "system") {
        const on = await api.systemAlertsGet();
        await api.systemAlertsSet(on.filter((k) => k !== event.id.slice(SYSTEM_PREFIX.length)));
      } else {
        const watched = await api.statusAlertsGet();
        await api.statusAlertsSet(watched.filter((id) => id !== event.id.slice(STATUS_PREFIX.length)));
      }
      onDismiss("muted");
    } catch (e) {
      // A failed save must not close the alert as muted: the watch-list is unchanged.
      setFailed(errText(e));
    }
  };

  return (
    <div data-actions className="@container flex flex-nowrap items-center gap-1">
      {kind === "task" && (
        <>
          <button
            ref={primary}
            type="button"
            onClick={() =>
              void api.taskComplete(event.id.slice(TASK_PREFIX.length)).then(
                () => {
                  onCompleted?.();
                  onDismiss("done");
                },
                (e) => setFailed(errText(e)),
              )
            }
            className={PRIMARY}
          >
            <CheckIcon />
            {t("alert.completeTask")}
          </button>
          {failed && (
            <span role="alert" title={failed} className="min-w-0 truncate text-[11px] text-danger">
              {failed}
            </span>
          )}
        </>
      )}
      {(kind === "pr" || kind === "mention") && event.link && (
        <button
          ref={primary}
          type="button"
          onClick={() => {
            open(event.link)();
            onDismiss("done");
          }}
          className={PRIMARY}
        >
          {kind === "pr" ? <PullIcon /> : <LinkIcon />}
          {t(kind === "pr" ? "alert.openPr" : "alert.openMention")}
        </button>
      )}
      {kind === "meeting" && event.meet && (
        <button
          ref={primary}
          type="button"
          onClick={() => {
            void api.openLink(event.meet);
            onDismiss("done");
          }}
          className={PRIMARY}
        >
          <VideoIcon />
          {t("alert.joinMeet")}
        </button>
      )}
      {kind === "status" && event.link && (
        <button ref={primary} type="button" onClick={open(event.link)} className={PRIMARY}>
          <LinkIcon />
          {t("alert.openStatus")}
        </button>
      )}
      {kind === "weather" && (
        <button
          ref={primary}
          type="button"
          onClick={() => {
            void emit(OPEN_TAB_EVENT, "weather");
            void api.mainShow();
            onDismiss("done");
          }}
          className={`${PRIMARY} ${event.tag === "severe" ? "!bg-danger !shadow-danger/30 !text-white" : ""}`}
        >
          <ForecastIcon />
          {t("alert.openForecast")}
        </button>
      )}
      {kind === "system" && (
        <button
          ref={primary}
          type="button"
          onClick={() => {
            void emit(OPEN_TAB_EVENT, "system");
            void api.mainShow();
            onDismiss("done");
          }}
          className={`${PRIMARY} ${event.tag === "severe" ? "!bg-danger !shadow-danger/30 !text-white" : ""}`}
        >
          <PulseIcon size={14} />
          {t("alert.openSystem")}
        </button>
      )}
      {kind === "model" && onOpenModels && (
        <button
          ref={primary}
          type="button"
          onClick={() => {
            onOpenModels();
            onDismiss("done");
          }}
          className={PRIMARY}
        >
          <LinkIcon />
          {t("alert.openModels")}
        </button>
      )}
      {kind === "invite" && (
        <>
          <button ref={primary} type="button" disabled={answering} onClick={() => answer("accepted")} className={`${PRIMARY} disabled:opacity-60`}>
            <CheckIcon />
            {t("alert.invite.accept")}
          </button>
          <button type="button" disabled={answering} onClick={() => answer("declined")} className={`${SECONDARY} disabled:opacity-60`}>
            <CrossIcon />
            {t("alert.invite.decline")}
          </button>
        </>
      )}
      {failed && (
        <span role="alert" title={failed} className="min-w-0 truncate text-[11px] text-danger">
          {failed}
        </span>
      )}
      {(kind === "meeting" || kind === "invite") && event.link && (
        <button
          ref={event.meet || kind === "invite" ? undefined : primary}
          type="button"
          onClick={open(event.link)}
          aria-label={t("alert.openCalendar")}
          title={t("alert.openCalendar")}
          className={event.meet || kind === "invite" ? SECONDARY : PRIMARY}
        >
          <CalendarIcon />
          {/* With a Meet button beside it the label gives way on narrow pop-ups so every action fits one line. */}
          <span className={event.meet || kind === "invite" ? "hidden @[480px]:inline" : undefined}>{t("alert.openCalendar")}</span>
        </button>
      )}
      {(kind === "status" || kind === "weather" || kind === "system") && (
        <button
          type="button"
          onClick={() => void mute()}
          title={kind === "weather" ? t("alert.weatherMuteTitle") : kind === "system" ? t("alert.systemMuteTitle") : undefined}
          className={SECONDARY}
        >
          <BellOffIcon />
          {t("alert.silence")}
        </button>
      )}
      {(kind === "meeting" || kind === "task") && <SnoozeButton onSnooze={snooze} />}
      {extra}
      {onCloseAll && (
        <button
          type="button"
          onClick={onCloseAll}
          aria-label={t("alert.closeAll")}
          title={t("alert.closeAll")}
          className="ml-auto inline-flex h-8 shrink-0 items-center gap-1 whitespace-nowrap rounded-lg bg-edge px-2 text-[13px] text-fg transition hover:brightness-125 active:scale-[.97]"
        >
          <CrossIcon />
          <span className={event.meet ? "hidden @[480px]:inline" : "hidden @[360px]:inline"}>{t("alert.closeAll")}</span>
          {count ? <span className="font-mono text-[11px] text-muted">{count}</span> : null}
        </button>
      )}
      {!hideClose && (
        <button
          type="button"
          onClick={() => onDismiss()}
          title="Esc"
          className={`${onCloseAll ? "" : "ml-auto "}inline-flex h-8 items-center gap-1.5 rounded-lg px-3 text-[13px] text-muted hover:bg-edge hover:text-fg`}
        >
          <CrossIcon />
          {t("alert.close")}
        </button>
      )}
    </div>
  );
});

export default AlertActions;
