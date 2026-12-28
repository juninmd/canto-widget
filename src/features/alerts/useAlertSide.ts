import { useEffect, useState } from "react";
import { api } from "../../lib/api";

/** The corner the pop-up rings on: the rows hug that side and the details open away from it. Read again at each `ring`. */
export function useAlertSide(ring: boolean): "left" | "right" {
  const [side, setSide] = useState<"left" | "right">("right");
  useEffect(() => {
    let live = true;
    void api.windowConfig().then(
      (cfg) => live && setSide(cfg?.alert_side === "left" ? "left" : "right"),
      () => {},
    );
    return () => {
      live = false;
    };
  }, [ring]);
  return side;
}
