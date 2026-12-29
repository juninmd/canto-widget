import type { AlertCardData } from "./alertGroups";
import AlertDetail from "./AlertDetail";
import CardTimeline from "./CardTimeline";
import PrAlert from "./PrAlert";
import { backendOf, type PrInfo } from "./prInfo";

export type Reading = { big?: boolean; onBig?: () => void };
type Props = Reading & { card: AlertCardData; info: PrInfo; onOpenNotes?: () => void };

/** What the selected card says: a pull request to read, or the event with its own boxes. */
export default function CardBody({ card, info, onOpenNotes, big, onBig }: Props) {
  const back = backendOf(card);
  if (back) return <PrAlert card={card} back={back} info={info} big={big} onBig={onBig} />;
  return (
    <div className="grid min-w-0 gap-2">
      <AlertDetail event={card.head} onOpenNotes={onOpenNotes} />
      <div className="grid min-w-0 gap-2 pl-12">
        <CardTimeline card={card} />
      </div>
    </div>
  );
}
