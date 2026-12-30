import { expect, test } from "bun:test";
import { navigateHit, type JumpNav, type TabJump } from "./globalSearchHit";

function nav() {
  const log: string[] = [];
  let jump: TabJump = { query: "", seq: 0 };
  const api: JumpNav = {
    setJump: (update) => {
      jump = update(jump);
      log.push(`jump:${jump.seq}:${jump.itemId ?? ""}`);
    },
    setSettingsFocus: (focus) => log.push(`focus:${focus ?? ""}`),
    setTab: (tab) => log.push(`tab:${tab}`),
    setAlertsOpen: (open) => log.push(`alerts:${open}`),
    setFocusId: (id) => log.push(`alertFocus:${id ?? ""}`),
  };
  return { api, log };
}

test("an alert hit opens the overlay focused on that exact card", () => {
  const { api, log } = nav();
  navigateHit(api, "alerts", "aviso", { tab: "alerts", query: "aviso", itemId: "a1" });
  expect(log).toEqual(["alertFocus:a1", "alerts:true"]);
});

test("a tab hit clears any alert focus and carries the item id and query", () => {
  const { api, log } = nav();
  navigateHit(api, "contacts", "álvaro", { tab: "contacts", query: "álvaro", itemId: "c2" });
  expect(log).toEqual(["alertFocus:", "jump:1:c2", "focus:", "tab:contacts"]);
});
