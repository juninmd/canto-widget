import { useId } from "react";
import type { AgendaItem, RsvpAnswer } from "../../lib/api";
import { hour, people, status } from "./agenda";
import { t } from "../../i18n";
import AgendaGuests from "./AgendaGuests";
import Avatar from "./Avatar";
import RsvpActions from "./RsvpActions";
import RsvpBadge, { ConflictBadge } from "./RsvpBadge";
import { useGuestPhotos } from "./useGuestPhotos";

type Props = {
  event: AgendaItem;
  conflicts?: string[];
  open: boolean;
  onToggle: () => void;
  onOpen: (url: string) => void;
  /** Absent where answering is not offered (the card then only shows the answer). */
  onRespond?: (id: string, answer: RsvpAnswer) => void;
  answering?: boolean;
  privacy?: boolean;
};

export default function AgendaCard({ event: e, conflicts = [], open, onToggle, onOpen, onRespond, answering, privacy = false }: Props) {
  const mask = privacy ? "blur-sm select-none" : "";
  const { label, now } = status(e);
  const detailsId = useId();
  const attachments = e.attachments ?? [];
  const attendees = e.attendees ?? [];
  const host = attendees.find((g) => g.organizer);
  const { photos, needsConsent } = useGuestPhotos(
    open,
    attendees.map((g) => g.email).filter(Boolean),
  );

  return (
    <div data-event-id={e.id} className={`rounded-xl border p-3 transition-colors ${now ? "border-accent bg-accent/10" : "border-edge bg-ink/60 hover:border-line hover:bg-ink"}`}>
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={open}
        aria-controls={detailsId}
        className="block w-full text-left"
      >
        <span className="flex items-baseline justify-between gap-2">
          <span className={`truncate text-sm font-medium text-fg ${mask}`}>{e.title}</span>
          <span className="shrink-0 text-[11px] text-muted">
            {hour(e)} <span aria-hidden="true">{open ? "▴" : "▾"}</span>
          </span>
        </span>
        {(label || e.response || e.calendar || conflicts.length > 0) && (
          <span className="flex flex-wrap items-center gap-1.5">
            {label && <span className={`text-[11px] font-semibold ${now ? "text-fg" : "text-muted"}`}>{label}</span>}
            {e.calendar && <span className={`max-w-full truncate rounded bg-edge px-1.5 text-[11px] text-muted ${mask}`}>{e.calendar}</span>}
            {e.response && <RsvpBadge response={e.response} />}
            {conflicts.length > 0 && <ConflictBadge titles={conflicts} privacy={privacy} />}
          </span>
        )}
        {e.location && <span className={`block truncate text-[11px] text-faint ${mask}`}>{e.location}</span>}
      </button>

      {/* An unanswered invite shows its buttons without opening the card; an answered one only when open. */}
      {onRespond && e.response && (open || e.response === "needsAction") && (
        <RsvpActions current={e.response} busy={answering} onAnswer={(a) => onRespond(e.id, a)} />
      )}

      {open && (
        <div id={detailsId} className="mt-2 space-y-1.5 border-t border-edge pt-2 text-[11px] text-muted">
          {people(e) && (
            <p className="flex items-center gap-1.5">
              {e.organizer && <Avatar name={host?.name ?? e.organizer} email={host?.email} size="md" photo={host && photos[host.email]} />}
              <span className={mask}>{people(e)}</span>
            </p>
          )}
          {e.description && <p className={`max-h-32 overflow-y-auto whitespace-pre-line text-faint ${mask}`}>{e.description}</p>}
          <AgendaGuests guests={attendees} total={e.guests ?? attendees.length} photos={photos} needsConsent={needsConsent} privacy={privacy} />
          {attachments.length > 0 && (
            <ul aria-label={t("agenda.attachments")} className="space-y-1">
              {attachments.map((a) => (
                <li key={a.url}>
                  <button
                    type="button"
                    onClick={() => onOpen(a.url)}
                    title={privacy ? undefined : a.url}
                    className="w-full truncate rounded bg-edge px-2 py-1 text-left text-fg hover:bg-line"
                  >
                    📄 <span className={mask}>{a.title}</span>
                  </button>
                </li>
              ))}
            </ul>
          )}
          {e.link && (
            <button type="button" onClick={() => onOpen(e.link)} className="canto-hit min-h-[24px] rounded-md px-1.5 hover:bg-hover hover:text-fg active:bg-active">
              {t("agenda.openInCalendar")}
            </button>
          )}
        </div>
      )}

      {e.meet && (
        <button
          type="button"
          onClick={() => onOpen(e.meet)}
          className={`mt-1.5 min-h-7 rounded px-2.5 text-xs font-semibold ${now ? "bg-accent text-on-accent" : "bg-edge text-fg"}`}
        >
          {t("agenda.joinMeet")}
        </button>
      )}
    </div>
  );
}
