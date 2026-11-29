import type { AlertCardData } from "./alertGroups";
import AlertDetail from "./AlertDetail";
import CardTimeline from "./CardTimeline";
import PrBody from "./PrBody";
import { backendOf, type PrInfo } from "./prInfo";

type Props = { card: AlertCardData; info: PrInfo; onOpenNotes?: () => void };

/** What the selected card says: its main event, the PR's timeline, then the PR's own description and pipeline. */
export default function CardBody({ card, info, onOpenNotes }: Props) {
  const back = backendOf(card);
  return (
    <div className="grid min-w-0 gap-2">
      <AlertDetail event={card.head} onOpenNotes={onOpenNotes} />
      <div className="grid min-w-0 gap-2 pl-12">
        <CardTimeline card={card} />
        {back && <PrBody back={back} info={info} />}
      </div>
    </div>
  );
}
