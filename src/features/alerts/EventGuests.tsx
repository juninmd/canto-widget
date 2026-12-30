import { useMemo, useState } from "react";
import type { Guest, Rsvp } from "../../lib/api";
import Avatar from "../agenda/Avatar";
import { useGuestPhotos } from "../agenda/useGuestPhotos";
import { GUEST_ICON } from "../agenda/RsvpBadge";
import { t } from "../../i18n";
import { useFitRows } from "./useFitRows";

const ROWS = 3;
/** Faces asked for before the list is opened: about what three lines hold. */
const FACES = 12;
/** Past this an opened list is worth narrowing by answer. */
const MANY = 12;
const ANSWERS: Rsvp[] = ["accepted", "tentative", "needsAction", "declined"];
const TONE: Record<Rsvp, string> = { accepted: "text-ok", tentative: "text-warn", needsAction: "text-muted", declined: "text-danger" };
const CHIP = "inline-flex h-7 max-w-full items-center gap-1.5 rounded-full bg-fg/5 text-[12.5px] ring-1 ring-inset ring-edge";

const answerOf = (g: Guest): Rsvp => g.response || "needsAction";

function Chip({ guest, photo }: { guest: Guest; photo?: string }) {
  const answer = answerOf(guest);
  const word = t(`agenda.guest.${answer}`);
  const name = guest.name || guest.email;
  const tip = [name !== guest.email && guest.email, word, guest.optional && t("agenda.guest.optional")].filter(Boolean).join(" · ");
  return (
    <span role="listitem" data-guest={answer} title={`${name}: ${tip}`} className={`${CHIP} pl-1 pr-2.5`}>
      <Avatar name={name} email={guest.email} photo={photo} />
      <span className={`truncate ${answer === "declined" ? "text-muted line-through" : ""}`}>{name}</span>
      <span aria-hidden="true" className={`shrink-0 font-bold ${TONE[answer]}`}>{GUEST_ICON[answer]}</span>
      <span className="sr-only">{word}</span>
    </span>
  );
}

/** Who else is coming, as chips: three lines at rest, and the whole list, however long, one click away in its own scroll. */
export default function EventGuests({ guests, unlisted }: { guests: Guest[]; unlisted: number }) {
  const [all, setAll] = useState(false);
  const [only, setOnly] = useState<Rsvp | null>(null);
  const list = useMemo(() => (all && only ? guests.filter((g) => answerOf(g) === only) : guests), [guests, all, only]);
  const { row, shown } = useFitRows({ rows: ROWS, count: list.length, id: list.map((g) => g.email || g.name).join(), all, spare: true });
  const photoEmails = useMemo(() => (all ? list : list.slice(0, FACES)).map((g) => g.email).filter(Boolean), [all, list]);
  const counts = useMemo(() => {
    const map: Record<Rsvp, number> = { accepted: 0, tentative: 0, needsAction: 0, declined: 0 };
    for (const g of guests) map[answerOf(g)]++;
    return map;
  }, [guests]);
  const { photos } = useGuestPhotos(true, photoEmails);
  const rest = list.length - shown;
  return (
    <section aria-label={t("alert.guests")} data-guests className="shrink-0 pt-2.5">
      {all && guests.length > MANY && (
        <div role="group" aria-label={t("alert.event.byAnswer")} className="mb-2 flex flex-wrap gap-1.5 motion-safe:animate-aba motion-reduce:animate-fade">
          {ANSWERS.map((a) => {
            const n = counts[a];
            return n > 0 && (
              <button key={a} type="button" aria-pressed={only === a} onClick={() => setOnly(only === a ? null : a)} className="inline-flex h-7 items-center gap-1.5 rounded-lg px-2 text-xs text-muted transition-[background-color,color,transform] hover:bg-edge hover:text-fg active:scale-95 aria-pressed:bg-edge aria-pressed:font-semibold aria-pressed:text-fg">
                <span aria-hidden="true" className={`font-bold ${TONE[a]}`}>{GUEST_ICON[a]}</span>
                {t(`agenda.guest.${a}`)} <span className="tnum">{n}</span>
              </button>
            );
          })}
        </div>
      )}
      <div ref={row} role="list" tabIndex={all ? 0 : undefined} className={`relative flex flex-wrap items-center gap-1.5 ${all ? "max-h-40 overflow-y-auto" : ""}`}>
        {list.slice(0, shown).map((g, i) => <Chip key={`${g.email || g.name}|${i}`} guest={g} photo={photos[g.email]} />)}
        {rest > 0 && (
          <button type="button" aria-expanded={false} aria-label={t("alert.event.moreGuests", { n: rest + unlisted })} onClick={() => setAll(true)} className={`${CHIP} tnum px-3 text-muted transition-[background-color,color,transform] hover:bg-edge hover:text-fg active:scale-95`}>
            +{rest + unlisted}
          </button>
        )}
      </div>
      {(all || (unlisted > 0 && rest === 0)) && (
        <p className="mt-1.5 flex items-center gap-2 text-xs text-muted">
          {unlisted > 0 && <span>{t("agenda.guestsMore", { n: unlisted })}</span>}
          {all && (
            <button type="button" aria-expanded onClick={() => (setAll(false), setOnly(null))} className="h-6 rounded-md px-1.5 transition hover:bg-edge hover:text-fg">
              {t("alert.fewer")}
            </button>
          )}
        </p>
      )}
    </section>
  );
}
