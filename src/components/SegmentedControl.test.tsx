import { afterEach, expect, mock, test } from "bun:test";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import SegmentedControl from "./SegmentedControl";

afterEach(cleanup);

test("renders a labelled group with pressed state and reports the picked value", () => {
  const picks: string[] = [];
  render(
    <SegmentedControl
      label="Visão"
      value="list"
      onChange={(v) => picks.push(v)}
      options={[
        { value: "list", content: "Lista", ariaLabel: "Lista" },
        { value: "grid", content: "Grade", ariaLabel: "Grade", title: "Ver em grade" },
      ]}
    />,
  );
  const group = screen.getByRole("group", { name: "Visão" });
  expect(group.className).toContain("canto-segmented");
  const list = screen.getByRole("button", { name: "Lista" });
  const grid = screen.getByRole("button", { name: "Grade" });
  expect(list.getAttribute("aria-pressed")).toBe("true");
  expect(grid.getAttribute("aria-pressed")).toBe("false");
  expect(grid.getAttribute("title")).toBe("Ver em grade");
  fireEvent.click(grid);
  expect(picks).toEqual(["grid"]);
});

test("accepts an optional className on the control and on each option", () => {
  render(
    <SegmentedControl
      label="Modo"
      value="a"
      onChange={() => {}}
      className="extra"
      options={[
        { value: "a", content: "A", ariaLabel: "A", className: "w-7" },
        { value: "b", content: "B", ariaLabel: "B", className: "w-7" },
      ]}
    />,
  );
  expect(screen.getByRole("group", { name: "Modo" }).className).toContain("extra");
  expect(screen.getByRole("button", { name: "A" }).className).toContain("w-7");
});

test("does not render mocked options when none are given", () => {
  const onChange = mock(() => {});
  render(<SegmentedControl label="Vazio" value={undefined as never} onChange={onChange} options={[]} />);
  expect(screen.queryAllByRole("button")).toHaveLength(0);
});
