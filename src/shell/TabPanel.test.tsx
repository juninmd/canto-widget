import { afterEach, expect, test } from "bun:test";
import { act, cleanup, render, screen } from "@testing-library/react";
import TabPanel, { ARRIVING_MS } from "./TabPanel";
import { TABS } from "./TabBar";

afterEach(cleanup);
const at = (tab: "tasks" | "notes" | "agenda") => (
  <TabPanel tab={tab} tabs={TABS} vertical={false}>
    conteúdo
  </TabPanel>
);
const side = () => screen.getByRole("tabpanel").dataset.side;

test("the panel enters from the side of the picked tab, and from no side when the window opens", () => {
  const { rerender } = render(at("notes"));
  expect(side()).toBeUndefined();
  rerender(at("agenda"));
  expect(side()).toBe("1");
  rerender(at("tasks"));
  expect(side()).toBe("-1");
  rerender(at("tasks"));
  expect(side()).toBe("-1");
});

test("rows only cascade right after a switch: a list that changes later must not dance", async () => {
  render(at("notes"));
  expect(screen.getByRole("tabpanel").hasAttribute("data-arriving")).toBe(true);
  await act(() => new Promise((r) => setTimeout(r, ARRIVING_MS + 50)));
  expect(screen.getByRole("tabpanel").hasAttribute("data-arriving")).toBe(false);
});
