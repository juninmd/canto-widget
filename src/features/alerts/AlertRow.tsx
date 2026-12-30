import type { AlertCardData } from "./alertGroups";
import { kindOf } from "./alerts";
import { TONE } from "./AlertStrip";
import type { AvatarSide } from "./alertPrefs";
import AuthorFace from "./AuthorFace";
import { usePrAuthor } from "./prAuthor";
import { barStyle } from "./autoClose";
import { rowTitle, rowWhen } from "./alertRows";
import { KIND_ICON } from "./kindIcon";
import Avatar from "../agenda/Avatar";
import { useGuestPhotos } from "../agenda/useGuestPhotos";
import { CrossIcon } from "../../components/Icons";
import WeatherIcon from "../weather/WeatherIcon";
import { weatherAlertCondition } from "../weather/weather";
import { api, type AlertOutcome } from "../../lib/api";
import { t } from "../../i18n";

const FACES = 3;
const NAMES = 12;

function Faces({ card }: { card: AlertCardData }) {
  const guests = (card.head.attendees ?? []).filter((g) => g.response !== "declined").slice(0, FACES);
  const emails = guests.map((g) => g.email).filter(Boolean);
  const { photos } = useGuestPhotos(true, emails);
  if (guests.length === 0) return null;
  return (
    <span data-faces title={(card.head.attendees ?? []).slice(0, NAMES).map((g) => g.name || g.email).join(", ")} className="flex shrink-0 pl-1">
      {guests.map((g) => (
        <span key={g.email || g.name} className="-ml-1 rounded-full ring-1 ring-panel">
          <Avatar name={g.name || g.email} email={g.email} photo={photos[g.email]} />
        </span>
      ))}
    </span>
  );
}

type Props = {
  card: AlertCardData;
  open: boolean;
  /** Only the icon: the edge style after a few seconds. */
  icon?: boolean;
  /** Inside the pill's list the row is plain and takes the width it is given. */
  bare?: boolean;
  /** Where the face of who opened the pull request goes. */
  avatar?: AvatarSide;
  /** Share of the auto-close time left; undefined when it is off. */
  left?: number;
  onToggle: (keyboard: boolean) => void;
  onFocus: () => void;
  onClose: (outcome?: AlertOutcome) => void;
};

/** One pending alert at rest: what it is and since when. The details open beside it, so the row never moves. */
export default function AlertRow({ card, open, icon, bare, avatar = "none", left, onToggle, onFocus, onClose }: Props) {
  const { head } = card;
  const kind = kindOf(head);
  const tone = TONE[card.tone];
  const title = rowTitle(card);
  const when = rowWhen(card);
  const author = usePrAuthor(card, avatar !== "none");
  const frame = bare
    ? `h-11 rounded-lg ${open ? "bg-hover" : ""}`
    : `h-[46px] rounded-xl border bg-panel ${open ? tone.border : "border-edge"} ${icon ? "w-11" : "w-[420px] max-w-full"}`;
  return (
    <div data-alert-id={card.id} className={`relative flex shrink-0 items-center overflow-hidden text-fg ${frame}`}>
      <button
        type="button"
        data-nav
        aria-expanded={open}
        aria-label={[title, when].filter(Boolean).join(", ")}
        onClick={(e) => onToggle(e.detail === 0)}
        onFocus={(e) => e.target.matches(":focus-visible") && onFocus()}
        className={`flex h-full min-w-0 flex-1 items-center gap-2.5 text-left text-[13px] outline-offset-[-3px] ${icon ? "justify-center" : author && avatar === "left" ? "pl-2 pr-2" : "pl-3 pr-2"}`}
      >
        {author && (icon || avatar === "left") && <AuthorFace who={author} ring={icon ? tone.ring : undefined} />}
        {!(icon && author) && <span aria-hidden="true" className={`grid size-5 shrink-0 place-items-center [&_svg]:size-4 ${tone.text}`}>
          {kind === "weather" ? <WeatherIcon condition={weatherAlertCondition(head.id)} className="size-5" /> : KIND_ICON[kind]}
        </span>}
        {!icon && (
          <>
            <b className="min-w-0 flex-1 truncate font-semibold">{title}</b>
            {!bare && kind === "meeting" && <Faces card={card} />}
            {when && <span className="tnum shrink-0 text-xs text-muted">{when}</span>}
            {author && avatar === "right" && <AuthorFace who={author} />}
          </>
        )}
      </button>
      {!icon && !bare && kind === "meeting" && head.meet && (
        <button
          type="button"
          aria-label={t("alert.joinMeet")}
          title={t("alert.joinMeet")}
          onClick={() => {
            void api.openLink(head.meet);
            onClose("done");
          }}
          className="mr-1 h-7 shrink-0 rounded-lg bg-accent px-2.5 text-xs font-semibold text-on-accent transition hover:brightness-110"
        >
          {t("strip.join")}
        </button>
      )}
      {!icon && (
        <button
          type="button"
          onClick={() => onClose()}
          aria-label={t("alert.closeOne", { title })}
          title={t("alert.close")}
          className="mr-1.5 grid size-7 shrink-0 place-items-center rounded-lg text-faint transition hover:bg-edge hover:text-fg"
        >
          <CrossIcon />
        </button>
      )}
      {left !== undefined && (
        <span aria-hidden="true" data-autoclose style={barStyle(left)} className="pointer-events-none absolute inset-x-0 bottom-0 h-0.5 bg-accent transition-transform duration-200 ease-linear" />
      )}
    </div>
  );
}
