import { api, type AgendaItem } from "../../lib/api";
import ContactAvatar from "../contacts/ContactAvatar";
import { ageText, greetingLink } from "../contacts/contactExtras";
import { useContactPhotos } from "../contacts/useContactPhotos";
import { t } from "../../i18n";

/** Everyone the birthday alert is about; on the day itself, each with a WhatsApp greeting already typed when there is a number. */
export default function AlertBirthday({ event }: { event: AgendaItem }) {
  const people = event.people ?? [];
  const photos = useContactPhotos(people);
  return (
    <ul className="flex max-h-56 min-w-0 flex-col gap-1.5 overflow-y-auto">
      {people.map((person, i) => {
        const greet = event.tag === "today" ? greetingLink(person) : null;
        return (
          <li key={i} className="flex min-w-0 items-center gap-2.5">
            <ContactAvatar contact={person} photos={photos} className="size-8" />
            <span className="flex min-w-0 flex-1 flex-col">
              <span className="truncate text-xs font-semibold text-fg">{person.name}</span>
              {person.age !== null && <span className="text-[11px] text-muted">{ageText(person.age)}</span>}
            </span>
            {greet && (
              <button
                type="button"
                aria-label={t("contacts.greet", { name: person.name })}
                onClick={() => void api.openLink(greet)}
                className="canto-hit h-7 shrink-0 rounded-lg bg-ok/15 px-2.5 text-[12px] font-semibold text-ok transition hover:bg-ok/25"
              >
                {t("contacts.greetShort")}
              </button>
            )}
          </li>
        );
      })}
    </ul>
  );
}
