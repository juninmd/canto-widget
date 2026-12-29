import { api, type AgendaItem } from "../../lib/api";
import { hour, startOf } from "../agenda/agenda";
import Avatar from "../agenda/Avatar";
import { GUEST_ICON } from "../agenda/RsvpBadge";
import { useGuestPhotos } from "../agenda/useGuestPhotos";
import { CalendarIcon } from "../../components/Icons";
import { LOCALE, t } from "../../i18n";
import { kindOf } from "./alerts";
import { ClashIcon, PlaceIcon, ReadingSizeIcon } from "./alertIcons";
import EventGuests from "./EventGuests";
import EventText from "./EventText";
import { eventRange, placeUrl, useStartsIn } from "./eventTime";
import { useInviteClash } from "./inviteClash";
import { FileChip, LastTime, type Prep } from "./meetingPrep";

type Props = {
  event: AgendaItem;
  prep: Prep;
  onOpenNotes?: () => void;
  /** Whether the window is at its reading width, and how to change it; without `onBig` it can't change. */
  big?: boolean;
  onBig?: () => void;
};

const open = (url: string) => () => void api.openLink(url).catch(() => {});

function Countdown({ event }: { event: AgendaItem }) {
  return <b data-countdown className="tnum shrink-0 font-semibold text-accent-text">{useStartsIn(event)}</b>;
}

/** A meeting about to start or an invite to answer: when, who called it, what it is about and who is coming, each said once. */
export default function EventAlert({ event, prep, onOpenNotes, big, onBig }: Props) {
  const invite = kindOf(event) === "invite";
  const people = event.attendees ?? [];
  const host = people.find((g) => g.organizer);
  const guests = people.filter((g) => g !== host);
  const mine = !!host?.me;
  const email = host?.email || event.organizer_email || "";
  const name = host?.name || event.organizer || "";
  const { photos } = useGuestPhotos(true, email ? [email] : []);
  const [clash, ...others] = useInviteClash(event, invite);
  const files = event.attachments ?? [];
  const text = event.description ?? "";
  const reads = !!(text || event.description_html || files.length || prep.last || prep.notes?.length);
  const bigLabel = t(big ? "alert.desc.collapse" : "alert.desc.expand");
  const place = event.location.trim();
  const byLink = /^https?:/i.test(place);
  return (
    // The description gives way first; when even that isn't enough the card scrolls, so the buttons never cover a guest.
    // It reaches the edge of the card, or the scroll would cut the description's bleed.
    <div data-event-alert className="ml-[calc(var(--read-l,.75rem)*-1)] mr-[calc(var(--read-r,.75rem)*-1)] flex min-h-0 flex-col overflow-y-auto pb-0.5 pl-[var(--read-l,.75rem)] pr-[var(--read-r,.75rem)] text-[13px] leading-normal">
      <header className={`flex shrink-0 gap-3 ${reads ? "pb-2.5" : ""}`}>
        {name && <span className="pt-0.5"><Avatar name={name} email={email} size="lg" photo={photos[email]} /></span>}
        <div className="min-w-0 flex-1">
          <div className="flex min-h-6 items-center gap-1.5 pr-7 text-muted">
            {!name && <span aria-hidden="true" className="shrink-0 text-accent-text"><CalendarIcon /></span>}
            {invite ? (
              <b className="shrink-0 font-semibold text-fg">{startOf(event).toLocaleDateString(LOCALE, { weekday: "short", day: "2-digit", month: "2-digit" })}</b>
            ) : (
              <Countdown event={event} />
            )}
            <span data-range className="tnum min-w-0 flex-1 truncate">{eventRange(event)}</span>
            {onBig && reads && (
              <button type="button" aria-pressed={!!big} aria-label={bigLabel} title={bigLabel} onClick={onBig} className="grid size-7 shrink-0 place-items-center rounded-lg text-faint transition hover:bg-edge hover:text-fg">
                <ReadingSizeIcon open={!!big} />
              </button>
            )}
          </div>
          <h1 className={`mt-0.5 line-clamp-3 font-semibold leading-snug [text-wrap:pretty] ${big ? "text-[19px]" : "text-[17px]"}`}>{event.title}</h1>
          <div className="mt-1 flex min-w-0 flex-wrap items-center gap-x-3 gap-y-0.5 text-muted empty:hidden">
            {name && (
              <span data-organizer title={email} className="min-w-0 truncate">
                {t(mine ? "alert.event.mine" : invite ? "alert.event.invitedYou" : "alert.event.organizes", { name })}
                {host && !mine && (host.response === "declined" || host.response === "tentative") && (
                  <span className="ml-1.5">
                    <span aria-hidden="true">{GUEST_ICON[host.response]} </span>
                    {t(`agenda.guest.${host.response}`)}
                  </span>
                )}
              </span>
            )}
            {place && place !== event.meet && (
              <button type="button" data-place title={byLink ? place : t("alert.event.map")} onClick={open(placeUrl(place))} className="inline-flex max-w-full items-center gap-1.5 text-left hover:text-fg hover:underline">
                <span aria-hidden="true" className="shrink-0"><PlaceIcon /></span>
                <span className="truncate">{place}</span>
              </button>
            )}
          </div>
          {clash && (
            <p data-clash className="mt-1.5 flex items-start gap-1.5 text-warn">
              <span aria-hidden="true" className="mt-0.5 shrink-0"><ClashIcon /></span>
              <span className="min-w-0 break-words">
                {t("alert.event.clash", { title: clash.title, start: hour(clash), end: hour({ ...clash, start: clash.end }) })}
                {others.length > 0 && ` ${t("alert.event.clashMore", { n: others.length })}`}
              </span>
            </p>
          )}
        </div>
      </header>
      {reads && (
        <div data-desc-box tabIndex={0} role="region" aria-label={t("alert.event.agenda")} className={`pr-read min-h-14 overflow-y-auto border-y border-edge bg-ink ${big ? "text-[14.5px]" : "text-[13.5px]"}`}>
          {(text || event.description_html) && <EventText html={event.description_html} text={text} className={big ? "text-[14.5px]" : "text-[13.5px]"} />}
          {files.length > 0 && (
            <div className="mt-2.5 flex flex-wrap gap-1.5 first:mt-0">
              {files.map((f) => <FileChip key={f.url} label={f.title} title={f.url} onClick={open(f.url)} />)}
            </div>
          )}
          <LastTime prep={prep} onOpenNotes={onOpenNotes} />
        </div>
      )}
      {guests.length > 0 && <EventGuests guests={guests} unlisted={Math.max(0, (event.guests ?? 0) - people.length)} />}
    </div>
  );
}
