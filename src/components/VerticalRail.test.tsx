import { afterEach, expect, test } from "bun:test";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { t } from "../i18n";
import VerticalRail from "./VerticalRail";

afterEach(cleanup);

test("renders a vertical tablist shell with the pin state and toggles it", () => {
  let pinned = false;
  const { rerender } = render(
    <VerticalRail label="Navegação" pinned={pinned} onPinned={(next) => (pinned = next)}>
      <button type="button" role="tab" aria-selected="true">A</button>
      <button type="button" role="tab" aria-selected="false">B</button>
    </VerticalRail>,
  );
  const list = screen.getByRole("tablist", { name: "Navegação" });
  expect(list.getAttribute("aria-orientation")).toBe("vertical");
  const pin = screen.getByRole("button", { name: t("tabs.rail.pin") });
  expect(pin.getAttribute("aria-pressed")).toBe("false");
  fireEvent.click(pin);
  expect(pinned).toBe(true);
  rerender(
    <VerticalRail label="Navegação" pinned onPinned={() => {}}>
      <button type="button" role="tab" aria-selected="true">A</button>
    </VerticalRail>,
  );
  expect(screen.getByRole("button", { name: t("tabs.rail.unpin") }).getAttribute("aria-pressed")).toBe("true");
});

test("passes width, sliding, key handling and an indicator to the rail", () => {
  const keys: string[] = [];
  const { container } = render(
    <VerticalRail
      label="PRs"
      pinned
      onPinned={() => {}}
      width={160}
      sliding
      onKeyDown={(e) => keys.push(e.key)}
      indicator={<span data-testid="indicator" />}
    >
      <button type="button" role="tab" aria-selected="true">A</button>
    </VerticalRail>,
  );
  const root = container.querySelector<HTMLElement>("[data-pinned]")!;
  expect(root.className).toContain("data-[pinned=true]:w-[160px]");
  expect(screen.getByRole("tablist").hasAttribute("data-sliding")).toBe(true);
  expect(screen.getByTestId("indicator")).toBeTruthy();
  fireEvent.keyDown(screen.getByRole("tablist"), { key: "ArrowDown" });
  expect(keys).toEqual(["ArrowDown"]);
  expect(root.querySelector(".canto-rail")).toBeTruthy();
});
