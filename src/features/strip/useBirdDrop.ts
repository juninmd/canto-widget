import { useRef, useState, type DragEvent } from "react";
import { errText, todayLocal } from "../../lib/api";
import { LOCALE, t } from "../../i18n";
import { discard, holdsText, keep, readDrop } from "../canary/capture";
import type { QuickTask } from "../tasks/quickAdd";
import { shortTitle } from "./stripModel";
import type { Bird } from "./useBird";

/** The day, unless it is today, and the time understood: what was read is confirmed before it is trusted. */
function whenLabel({ day, time }: QuickTask): string {
  const date = day && day !== todayLocal() ? new Date(`${day}T12:00`).toLocaleDateString(LOCALE, { day: "2-digit", month: "2-digit" }) : null;
  return [date, time].filter(Boolean).join(" ");
}

/** Text or a link let go over the pill: the bird takes it, says what it became and can give it back. */
export function useBirdDrop(bird: Bird | null, on: boolean) {
  const [over, setOver] = useState(false);
  // The pill's own thumbnail can be dragged out; passing over the pill on the way is not a delivery.
  const own = useRef(false);
  const busy = useRef(false);
  const takes = (e: DragEvent) => !!bird && on && !own.current && holdsText(e.dataTransfer);

  async function take(e: DragEvent) {
    const caught = readDrop(e.dataTransfer);
    if (!bird || busy.current) return;
    if (!caught) return bird.say({ mood: "idle", text: t("strip.drop.nothing") });
    busy.current = true;
    try {
      const id = await keep(caught);
      const title = caught.kind === "task" ? [shortTitle(caught.quick.title, 22), whenLabel(caught.quick)].filter(Boolean).join(" · ") : caught.title;
      const undo = () => void discard(id).then(() => bird.say({ mood: "idle", text: t("strip.tip.undone") }), (err) => bird.say({ mood: "idle", text: errText(err) }));
      bird.say({ mood: "eat", text: t(caught.kind === "task" ? "strip.drop.task" : "strip.drop.note", { title }), undo });
    } catch (err) {
      bird.say({ mood: "idle", text: errText(err) });
    } finally {
      busy.current = false;
    }
  }

  return {
    over,
    handlers: {
      onDragStart: () => void (own.current = true),
      onDragEnd: () => void (own.current = false),
      onDragOver: (e: DragEvent) => {
        if (!takes(e)) return;
        e.preventDefault();
        e.dataTransfer.dropEffect = "copy";
        setOver(true);
      },
      onDragLeave: (e: DragEvent) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setOver(false);
      },
      onDrop: (e: DragEvent) => {
        if (!takes(e)) return;
        e.preventDefault();
        setOver(false);
        void take(e);
      },
    },
  };
}
