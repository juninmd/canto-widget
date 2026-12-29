import { forwardRef, useState, type ReactNode } from "react";
import { api, errText, type AgendaItem, type AlertOutcome, type RsvpAnswer } from "../../lib/api";
import { CalendarIcon, CheckIcon, CrossIcon, VideoIcon } from "../../components/Icons";
import { t, type MessageKey } from "../../i18n";
import { INVITE_PREFIX, kindOf } from "./alerts";
import { PRIMARY, SECONDARY } from "./actionLook";
import SnoozeButton from "./SnoozeButton";

type Props = {
  event: AgendaItem;
  onDismiss: (outcome?: AlertOutcome) => void;
  onSnooze: (minutes: number) => void;
  /** More buttons of the card, before the way to the calendar. */
  extra?: ReactNode;
};

const ANSWERS: { id: RsvpAnswer; label: MessageKey; icon: ReactNode }[] = [
  { id: "accepted", label: "alert.invite.accept", icon: <CheckIcon /> },
  { id: "tentative", label: "alert.qa.maybe", icon: <b aria-hidden="true">?</b> },
  { id: "declined", label: "alert.invite.decline", icon: <CrossIcon /> },
];

/** The buttons of a calendar event: join or answer first, the calendar itself last. */
const EventActions = forwardRef<HTMLButtonElement, Props>(function EventActions({ event, onDismiss, onSnooze, extra }, primary) {
  const invite = kindOf(event) === "invite";
  const main = invite || !!event.meet;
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
  const calendar = event.link && (
    <button
      ref={main ? undefined : primary}
      type="button"
      onClick={() => void api.openLink(event.link)}
      aria-label={t("alert.openCalendar")}
      title={t("alert.openCalendar")}
      className={main ? `${SECONDARY} !px-2.5` : PRIMARY}
    >
      <CalendarIcon />
      {!main && t("alert.openCalendar")}
    </button>
  );
  return (
    <>
      {invite &&
        ANSWERS.map(({ id, label, icon }, i) => (
          <button key={id} ref={i ? undefined : primary} type="button" disabled={answering} onClick={() => answer(id)} className={`${i ? SECONDARY : PRIMARY} disabled:opacity-60`}>
            <span aria-hidden="true" className="@max-[400px]:hidden">{icon}</span>
            {t(label)}
          </button>
        ))}
      {!invite && event.meet && (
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
      {failed && (
        <span role="alert" title={failed} className="min-w-0 truncate text-[11px] text-danger">
          {failed}
        </span>
      )}
      {!main && calendar}
      {!invite && <SnoozeButton onSnooze={onSnooze} />}
      {extra}
      {main && calendar}
    </>
  );
});

export default EventActions;
