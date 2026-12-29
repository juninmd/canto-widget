import type { CSSProperties } from "react";
import type { Contact } from "../../lib/api";
import { ageText, ageToday, greetingLink } from "./contactExtras";
import { t } from "../../i18n";
import ContactAvatar from "./ContactAvatar";
import { MINI } from "./ContactDetails";

type Props = { people: Contact[]; photos: Record<string, string>; today: Date; onOpen: (url: string) => void; onShow: (id: string) => void };

/** Today's birthdays on top of the address book, each with a WhatsApp greeting already typed when there is a number. */
export default function ContactBirthdays({ people, photos, today, onOpen, onShow }: Props) {
  if (people.length === 0) return null;
  return (
    <section
      aria-label={t("contacts.birthdays.title")}
      data-birthdays
      className="wx-glass wx-rise shrink-0 bg-gradient-to-br from-warn/15 via-warn/5 to-transparent p-3"
    >
      <ul className="flex flex-col gap-1.5">
        {people.map((contact, i) => {
          const age = ageToday(contact, today);
          const wa = greetingLink(contact);
          return (
            <li key={contact.id} className="canto-pop flex items-center gap-2.5" style={{ "--i": i } as CSSProperties}>
              <button type="button" onClick={() => onShow(contact.id)} className="canto-hit flex min-w-0 flex-1 items-center gap-2.5 text-left">
                <span className="canto-glow relative shrink-0">
                  <ContactAvatar contact={contact} photos={photos} className="size-8 ring-2 ring-warn/60" />
                </span>
                <span className="flex min-w-0 flex-col">
                  <span className="truncate text-xs font-semibold text-fg">{contact.name}</span>
                  {age !== null && <span className="text-[11px] text-muted">{ageText(age)}</span>}
                </span>
              </button>
              {wa && (
                <button
                  type="button"
                  aria-label={t("contacts.greet", { name: contact.name })}
                  onClick={() => onOpen(wa)}
                  className={`${MINI} shrink-0 bg-ok/15 text-ok hover:bg-ok/25`}
                >
                  {t("contacts.greetShort")}
                </button>
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
