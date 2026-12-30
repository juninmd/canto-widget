import { afterEach, expect, test } from "bun:test";
import { useState } from "react";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import TabBar, { TABS, type Tab } from "./TabBar";

function Harness() {
  const [current, setCurrent] = useState<Tab>("tasks");
  return <TabBar current={current} onChange={setCurrent} />;
}

afterEach(cleanup);

const selected = () => screen.getAllByRole("tab").find((t) => t.getAttribute("aria-selected") === "true");

test("only the active tab is a Tab stop: the keyboard does not walk through six stops", () => {
  render(<Harness />);
  const stops = screen.getAllByRole("tab").filter((t) => t.tabIndex === 0);
  expect(stops.map((t) => t.textContent)).toEqual(["Tarefas"]);
});

test("aria-controls only points at a panel that exists on screen", () => {
  render(
    <>
      <Harness />
      <main id="panel-tasks" role="tabpanel" />
    </>,
  );
  const refs = screen.getAllByRole("tab").map((t) => t.getAttribute("aria-controls")).filter(Boolean);
  expect(refs).toEqual(["panel-tasks"]);
  expect(refs.every((id) => document.getElementById(id!))).toBe(true);
});

test("arrows switch tabs, wrapping at start and end", () => {
  render(<Harness />);
  const list = screen.getByRole("tablist");
  fireEvent.keyDown(list, { key: "ArrowLeft" });
  expect(selected()?.textContent).toBe("Ajustes");
  expect(document.activeElement).toBe(selected()!);
  fireEvent.keyDown(list, { key: "ArrowRight" });
  expect(selected()?.textContent).toBe("Tarefas");
});

test("Home and End jump to the edge tabs", () => {
  render(<Harness />);
  const list = screen.getByRole("tablist");
  fireEvent.keyDown(list, { key: "End" });
  expect(selected()?.textContent).toBe("Ajustes");
  fireEvent.keyDown(list, { key: "Home" });
  expect(selected()?.textContent).toBe("Tarefas");
});

// A DOM without layout: every tab "measures" 70 px, the more button 50 px and the bar 300 px.
function withLayout(run: () => void) {
  const proto = HTMLElement.prototype;
  const off = Object.getOwnPropertyDescriptor(proto, "offsetWidth");
  const cli = Object.getOwnPropertyDescriptor(proto, "clientWidth");
  Object.defineProperty(proto, "offsetWidth", {
    configurable: true,
    get(this: HTMLElement) {
      return this.hasAttribute("data-ruler") ? (this.dataset.label?.startsWith("mais") ? 50 : 70) : 0;
    },
  });
  Object.defineProperty(proto, "clientWidth", { configurable: true, get: () => 300 });
  try {
    run();
  } finally {
    if (off) Object.defineProperty(proto, "offsetWidth", off);
    else delete (proto as unknown as Record<string, unknown>).offsetWidth;
    if (cli) Object.defineProperty(proto, "clientWidth", cli);
    else delete (proto as unknown as Record<string, unknown>).clientWidth;
  }
}

const bar = () => screen.getAllByRole("tab").map((t) => t.textContent);

test("tabs that don't fit go to a 'mais' menu instead of being cut", () => {
  withLayout(() => {
    render(<Harness />);
    expect(bar()).toEqual(["Tarefas", "Notas", "Clipboard"]);
    fireEvent.click(screen.getByRole("button", { name: /mais/ }));
    const menu = screen.getByRole("menu");
    const items = screen.getAllByRole("menuitem").map((i) => i.textContent);
    expect(items).toHaveLength(22);
    expect(items[0]).toContain("Agenda");
    expect(items[0]).toContain("Alt+4");
    expect(menu).toBeDefined();
  });
});

test("picking a tab from the menu opens it and keeps it on the bar", () => {
  withLayout(() => {
    render(<Harness />);
    fireEvent.click(screen.getByRole("button", { name: /mais/ }));
    fireEvent.click(screen.getByRole("menuitem", { name: /GitHub/ }));
    expect(screen.queryByRole("menu")).toBeNull();
    expect(selected()?.textContent).toBe("GitHub");
    expect(bar()).toContain("GitHub");
    expect(bar()).toHaveLength(3);
  });
});

test("the open tab is on the bar even when it would not fit", () => {
  withLayout(() => {
    function Start() {
      const [current, setCurrent] = useState<Tab>("settings");
      return <TabBar current={current} onChange={setCurrent} />;
    }
    render(<Start />);
    expect(bar()).toContain("Ajustes");
    expect(selected()?.textContent).toBe("Ajustes");
  });
});

test("End jumps to a tab that was in the menu and the focus follows it", () => {
  withLayout(() => {
    render(<Harness />);
    fireEvent.keyDown(screen.getByRole("tablist"), { key: "End" });
    expect(selected()?.textContent).toBe("Ajustes");
    expect(document.activeElement?.textContent, "the focus would be lost with the menu").toBe("Ajustes");
  });
});

test("Esc closes the menu and a click outside does too", () => {
  withLayout(() => {
    render(
      <>
        <Harness />
        <p>fora</p>
      </>,
    );
    fireEvent.click(screen.getByRole("button", { name: /mais/ }));
    fireEvent.keyDown(screen.getByRole("menu"), { key: "Escape" });
    expect(screen.queryByRole("menu")).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: /mais/ }));
    fireEvent.pointerDown(screen.getByText("fora"));
    expect(screen.queryByRole("menu")).toBeNull();
  });
});

test("with room for everything there is no 'mais' button", () => {
  render(<Harness />);
  expect(screen.queryByRole("button", { name: /mais/ })).toBeNull();
  expect(bar()).toHaveLength(25);
});

test("opening the menu focuses its first item; only the focused item is a Tab stop", () => {
  withLayout(() => {
    render(<Harness />);
    fireEvent.click(screen.getByRole("button", { name: /mais/ }));
    const items = screen.getAllByRole("menuitem");
    expect(document.activeElement).toBe(items[0]);
    expect(items.filter((i) => i.tabIndex === 0)).toEqual([items[0]]);
    fireEvent.keyDown(screen.getByRole("menu"), { key: "ArrowDown" });
    expect(document.activeElement).toBe(items[1]);
    expect(items.filter((i) => i.tabIndex === 0)).toEqual([items[1]]);
  });
});

test("arrows rove through the menu and wrap; Home and End jump to the edges", () => {
  withLayout(() => {
    render(<Harness />);
    fireEvent.click(screen.getByRole("button", { name: /mais/ }));
    const items = screen.getAllByRole("menuitem");
    const menu = screen.getByRole("menu");
    fireEvent.keyDown(menu, { key: "ArrowUp" });
    expect(document.activeElement).toBe(items[items.length - 1]);
    fireEvent.keyDown(menu, { key: "ArrowDown" });
    expect(document.activeElement).toBe(items[0]);
    fireEvent.keyDown(menu, { key: "End" });
    expect(document.activeElement).toBe(items[items.length - 1]);
    fireEvent.keyDown(menu, { key: "Home" });
    expect(document.activeElement).toBe(items[0]);
  });
});

test("Esc closes the menu and returns focus to the 'mais' button; ArrowDown on it opens the menu", () => {
  withLayout(() => {
    render(<Harness />);
    const more = screen.getByRole("button", { name: /mais/ });
    fireEvent.click(more);
    fireEvent.keyDown(screen.getByRole("menu"), { key: "Escape" });
    expect(screen.queryByRole("menu")).toBeNull();
    expect(document.activeElement).toBe(more);
    fireEvent.keyDown(more, { key: "ArrowDown" });
    expect(screen.getByRole("menu")).toBeDefined();
  });
});

test("holding Alt shows each tab's number; the shortcut is also exposed to assistive tech", () => {
  render(<Harness />);
  expect(screen.getAllByRole("tab")[1].getAttribute("aria-keyshortcuts")).toBe("Alt+2");
  expect(screen.getAllByRole("tab")[1].textContent).toBe("Notas");
  fireEvent.keyDown(window, { key: "Alt", altKey: true });
  expect(screen.getAllByRole("tab")[1].textContent).toBe("Notas2");
  fireEvent.keyUp(window, { key: "Alt", altKey: false });
  expect(screen.getAllByRole("tab")[1].textContent).toBe("Notas");
});

test("a tab with pending items shows a badge that says how many", () => {
  render(<TabBar current="tasks" onChange={() => {}} attention={{ github: 3, notes: 0 }} />);
  expect(screen.getByRole("tab", { name: "GitHub pendências: 3" })).toBeDefined();
  expect(screen.getByRole("tab", { name: "Notas" })).toBeDefined();
});

test("a pending tab hidden in 'mais' keeps its badge in the menu and dots the button", () => {
  withLayout(() => {
    render(<TabBar current="tasks" onChange={() => {}} attention={{ github: 3, gmail: 27 }} />);
    const more = screen.getByRole("button", { name: /mais/ });
    expect(more.querySelector("span.rounded-full")).toBeTruthy();
    fireEvent.click(more);
    expect(screen.getByRole("menuitem", { name: /GitHub pendências: 3/ })).toBeDefined();
    expect(screen.getByRole("menuitem", { name: /Gmail pendências: 27/ })).toBeDefined();
  });
});

test("hiding tabs in Ajustes keeps the bar on screen instead of crashing the whole window", () => {
  const { rerender } = render(<TabBar current="settings" onChange={() => {}} tabs={TABS} />);
  const fewer = TABS.filter((tab) => tab.id === "tasks" || tab.id === "settings");
  rerender(<TabBar current="settings" onChange={() => {}} tabs={fewer} />);
  expect(screen.getAllByRole("tab").map((t) => t.textContent)).toEqual(["Tarefas", "Ajustes"]);
});

test("tabs past the ninth do not advertise nonexistent Alt+10+ shortcuts", () => {
  render(<TabBar current="tasks" onChange={() => {}} tabs={TABS} />);
  const tabs = screen.getAllByRole("tab");
  expect(tabs[8].getAttribute("title")).toBe("Alt+9");
  expect(tabs[9].getAttribute("title")).toBeNull();
  expect(tabs[9].getAttribute("aria-keyshortcuts")).toBeNull();

  withLayout(() => {
    cleanup();
    render(<Harness />);
    fireEvent.click(screen.getByRole("button", { name: /mais/ }));
    const menuItems = screen.getAllByRole("menuitem").map((m) => m.textContent ?? "");
    expect(menuItems.some((txt) => txt.includes("Alt+10"))).toBe(false);
  });
});
