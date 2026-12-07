import { withoutHidden, type Category } from "./activity";
import { mergeFocus, type Day } from "./activityView";
import ActivityGoal, { type GoalDay } from "./ActivityGoal";
import ActivityHero from "./ActivityHero";
import ActivityList from "./ActivityList";
import ActivityTiles from "./ActivityTiles";
import ActivityTimeline from "./ActivityTimeline";
import FoldBlock from "../../components/FoldBlock";
import { t } from "../../i18n";
import { COLUMN, LAYOUT } from "./activityLayout";

const sum = (apps: { secs: number }[]) => apps.reduce((s, a) => s + a.secs, 0);

/** One day: the summary and the goal on one side, the timeline and the lists on the other (stacked on a narrow window). */
export default function ActivityDay({ day, before, hidden, onToggle, nowSec, goal, onRecategorize }: {
  day: Day;
  before: Day | undefined;
  hidden: ReadonlySet<Category>;
  onToggle: (c: Category) => void;
  nowSec: number | null;
  goal: { codeSecs: number; minutes: number; streakDays: number; days: GoalDay[]; editing: boolean; onEditing: (open: boolean) => void; onGoal: (min: number) => void };
  onRecategorize: (app: string, c: Category) => void;
}) {
  const shown = withoutHidden(day.apps, hidden);
  const spans = withoutHidden(day.spans, hidden);
  const dayStartMs = day.day;
  return (
    <div className={LAYOUT}>
      <div className={COLUMN}>
        <ActivityHero all={day.apps} shown={shown} hidden={hidden} onToggle={onToggle} reference={before ? sum(withoutHidden(before.apps, hidden)) : null} idleSecs={day.idleSecs} />
        <FoldBlock tab="activity" id="goal" title={t("fold.activity.goal")}>
        <ActivityGoal codeSecs={goal.codeSecs} goalMin={goal.minutes} streakDays={goal.streakDays} days={goal.days} editing={goal.editing} onEditing={goal.onEditing} onGoal={goal.onGoal} />
        </FoldBlock>
        <FoldBlock tab="activity" id="tiles" title={t("fold.activity.tiles")}>
          <ActivityTiles spans={spans} before={before ? withoutHidden(before.spans, hidden) : null} dayStartSec={Math.floor(dayStartMs / 1000)} />
        </FoldBlock>
      </div>
      <div className={COLUMN}>
        <FoldBlock tab="activity" id="timeline" title={t("fold.activity.timeline")}>
          <ActivityTimeline spans={spans} allSpans={day.spans} idle={day.idle} apps={shown} dayStartMs={dayStartMs} nowSec={nowSec} />
        </FoldBlock>
        <ActivityList apps={shown} focus={mergeFocus([day])} scope="day" onRecategorize={onRecategorize} />
      </div>
    </div>
  );
}
