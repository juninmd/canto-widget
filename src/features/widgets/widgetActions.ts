import { emit } from "@tauri-apps/api/event";
import { api } from "../../lib/api";
import { OPEN_TAB_EVENT } from "../alerts/alertEvents";

export function openTab(tab: string): void {
  void emit(OPEN_TAB_EVENT, tab);
  void api.mainShow().catch(() => {});
}

/** The Agentes tab, which takes what was waiting as read. */
export function openAgents(): void {
  void api.agentsSeen().catch(() => {});
  openTab("agents");
}
