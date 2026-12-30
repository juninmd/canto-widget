import { isEvent, type AlertCardData } from "./alertGroups";
import AlertDetail from "./AlertDetail";
import CardTimeline from "./CardTimeline";
import EventAlert from "./EventAlert";
import type { Prep } from "./meetingPrep";
import PrAlert from "./PrAlert";
import PrFull from "./PrFull";
import { backendOf, type PrInfo } from "./prInfo";

export type Reading = { big?: boolean; onBig?: () => void };
type Props = Reading & { card: AlertCardData; info: PrInfo; prep: Prep; onOpenNotes?: () => void };

/** What the selected card says: a pull request to read, or the event with its own boxes. */
export default function CardBody({ card, info, prep, onOpenNotes, big, onBig }: Props) {
  const back = backendOf(card);
  if (back && big && onBig) return <PrFull card={card} back={back} info={info} onBig={onBig} />;
  if (back) return <PrAlert card={card} back={back} info={info} onBig={onBig} />;
  if (isEvent(card)) return <EventAlert event={card.head} prep={prep} onOpenNotes={onOpenNotes} big={big} onBig={onBig} />;
  return (
    <div className="grid min-w-0 gap-2">
      <AlertDetail event={card.head} />
      <div className="grid min-w-0 gap-2 pl-12">
        <CardTimeline card={card} />
      </div>
    </div>
  );
}
