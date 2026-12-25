import { afterEach, expect, test } from "bun:test";
import { useState } from "react";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { hideNewTabs, parseHidden, visibleTabs } from "./tabs";
import TabsSection from "../features/settings/TabsSection";
import type { Tab } from "./TabBar";

afterEach(cleanup);

test("saved data that isn't a list of known tabs is ignored, and Ajustes can never be hidden", () => {
  expect(parseHidden('["github","gitlab"]')).toEqual(["github", "gitlab"]);
  expect(parseHidden('["settings","sumiu","notes"]')).toEqual(["notes"]);
  expect(parseHidden("{oops")).toEqual([]);
  expect(parseHidden('{"github":true}')).toEqual([]);
  expect(parseHidden(null)).toEqual([
    "gitlab", "status", "activity", "planner", "steam", "agents", "weather", "map", "market", "reads", "gtasks", "gmail", "gdrive", "contacts", "system", "dev",
  ]);
  expect(parseHidden("[]")).toEqual([]);
});

test("hidden tabs leave the bar; the order of the rest is kept", () => {
  const ids = visibleTabs(["notes", "gitlab"]).map((t) => t.id);
  expect(ids).toEqual([
    "tasks", "clipboard", "agenda", "home", "routines", "planner", "gtasks", "gmail", "gdrive", "contacts", "github", "status", "agents", "models", "activity",
    "weather", "map", "market", "system", "dev", "steam", "reads", "settings",
  ]);
});

test("a tab hidden by default also starts hidden for someone who saved a choice before it existed; AI models is visible", () => {
  const before = JSON.stringify(["tasks", "notes", "gitlab"]);
  const added: Tab[] = ["planner", "steam", "agents", "weather", "map", "market", "reads", "gtasks", "gmail", "gdrive", "contacts", "system", "dev"];
  expect(hideNewTabs(["gitlab"], before)).toEqual(["gitlab", "status", "activity", ...added]);
  expect(hideNewTabs([], "{oops")).toEqual(added);
  const known = JSON.stringify([
    "tasks", "notes", "clipboard", "agenda", "github", "gitlab", "status", "models", "activity", "settings",
    ...added,
  ]);
  expect(hideNewTabs(["gitlab"], known)).toEqual(["gitlab"]);
  expect(hideNewTabs(["status"], before)).toEqual(["status", "activity", ...added]);
  expect(parseHidden(null)).not.toContain("models");
});

function Harness({ start, startOrder = [] }: { start: Tab[]; startOrder?: Tab[] }) {
  const [hidden, setHidden] = useState<Tab[]>(start);
  const [order, setOrder] = useState<Tab[]>(startOrder);
  return (
    <TabsSection
      hidden={hidden}
      onChange={setHidden}
      order={order}
      onOrder={setOrder}
      layout="horizontal"
      onLayout={() => {}}
      pinned={false}
      onPinned={() => {}}
    />
  );
}

test("unchecking hides a tab and the last visible one can't be unchecked", () => {
  render(<Harness start={["notes", "clipboard", "agenda", "github", "routines", "planner", "agents", "status", "models", "activity", "steam", "weather", "map", "market", "system", "dev", "reads", "gtasks", "gmail", "gdrive", "contacts"]} />);
  const gitlab = screen.getByLabelText("GitLab") as HTMLInputElement;
  const tasks = screen.getByLabelText("Tarefas") as HTMLInputElement;
  expect(tasks.disabled).toBe(false);
  fireEvent.click(gitlab);
  expect(gitlab.checked).toBe(false);
  expect(tasks.disabled).toBe(true);
  expect(screen.queryByLabelText("Ajustes")).toBeNull();
});

const ALL_BUT = (...shown: Tab[]) => visibleTabs([]).map((t) => t.id).filter((id) => id !== "settings" && id !== "home" && !shown.includes(id));
const orderShown = () => screen.getAllByRole("listitem").map((row) => row.textContent?.replace(/Alt\+\d|⠿|↑|↓/g, "").trim());

test("the arrows reorder the visible tabs, the ends can't move further, and the default order comes back", () => {
  render(<Harness start={ALL_BUT("tasks", "notes", "agenda")} />);
  expect(orderShown()).toEqual(["Tarefas", "Notas", "Agenda", "Home"]);
  expect((screen.getByLabelText("mover Tarefas para cima") as HTMLButtonElement).disabled).toBe(true);
  expect((screen.getByLabelText("mover Home para baixo") as HTMLButtonElement).disabled).toBe(true);
  fireEvent.click(screen.getByLabelText("mover Agenda para cima"));
  fireEvent.click(screen.getByLabelText("mover Agenda para cima"));
  expect(orderShown()).toEqual(["Agenda", "Tarefas", "Notas", "Home"]);
  fireEvent.click(screen.getByText("restaurar a ordem padrão"));
  expect(orderShown()).toEqual(["Tarefas", "Notas", "Agenda", "Home"]);
  expect(screen.queryByText("restaurar a ordem padrão")).toBeNull();
});

test("a tab shown again goes back to the slot it had in the saved order", () => {
  render(<Harness start={ALL_BUT("tasks", "agenda")} startOrder={["agenda", "notes", "tasks"]} />);
  expect(orderShown()).toEqual(["Agenda", "Tarefas", "Home"]);
  fireEvent.click(screen.getByLabelText("Notas"));
  expect(orderShown()).toEqual(["Agenda", "Notas", "Tarefas", "Home"]);
});
