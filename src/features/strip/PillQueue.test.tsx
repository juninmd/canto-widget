import { afterEach, expect, test } from "bun:test";
import { act } from "react";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import type { StripSnapshot } from "../../lib/api";
import type { SharedFocus } from "./sharedFocus";
import { PillQueueChip, usePillQueue } from "./PillQueue";

const NOW = new Date(2026, 9, 9, 10, 0).getTime();
const at = (min: number) => NOW + min * 60_000;
const base: StripSnapshot = {
  cpu: 20, memory: 50, disk: null, network: [0, 0], gpu: null, temp: null, market: null, health: { down: 0, total: 0 },
  history: null, weather: { temp: 20, condition: "rain" }, event: null, reviews: 0, battery: null, tasks: 3, notices: 0,
};
const code = { value: "482913", from: "Loja Aurora", at: NOW };
const focus: SharedFocus = { title: "Revisar o PR", estimateMin: 45, savedSecs: 60, flushedAt: NOW };
const triage: StripSnapshot = { ...base, code, agenda: [{ title: "Planejamento da sprint", start_ms: at(1), place: "", meet: true }] };

function Harness({ snap, onToggle = () => {} }: { snap: StripSnapshot; onToggle?: () => void }) {
  const { view, index, total, next, reset } = usePillQueue(snap, focus, NOW);
  return (
    <>
      <output data-testid="view">{view.kind}</output>
      <button
        type="button"
        onClick={() => {
          reset();
          onToggle();
        }}
      >
        resumo
      </button>
      <PillQueueChip index={index} total={total} onNext={next} />
    </>
  );
}

afterEach(cleanup);
const click = (name: string) => act(async () => void fireEvent.click(screen.getByRole("button", { name })));

test("the chip stays out when only one thing is waiting", () => {
  render(<Harness snap={base} />);
  expect(document.querySelector("[data-pill-queue]")).toBeNull();
});

test("the chip walks 1/3, 2/3, 3/3 and back to 1/3 with the matching view", async () => {
  render(<Harness snap={triage} />);
  const chip = () => document.querySelector<HTMLButtonElement>("[data-pill-queue]")!;
  expect(chip().textContent).toBe("1/3›");
  expect(screen.getByTestId("view").textContent).toBe("code");
  await click("1 de 3 na fila; clique para ver o próximo");
  expect(chip().textContent).toBe("2/3›");
  expect(screen.getByTestId("view").textContent).toBe("meeting");
  await click("2 de 3 na fila; clique para ver o próximo");
  expect(chip().textContent).toBe("3/3›");
  expect(screen.getByTestId("view").textContent).toBe("focus");
  await click("3 de 3 na fila; clique para ver o próximo");
  expect(chip().textContent).toBe("1/3›");
  expect(screen.getByTestId("view").textContent).toBe("code");
});

test("the aria label and title carry the position placeholders", () => {
  render(<Harness snap={triage} />);
  const chip = screen.getByRole("button", { name: "1 de 3 na fila; clique para ver o próximo" });
  expect(chip.getAttribute("title")).toBe("próximo na fila");
  expect(chip.textContent).toContain("1/3");
  expect(chip.className).toContain("canto-hit");
  expect(chip.className).toContain("text-[10px]");
  expect(chip.hasAttribute("data-nav")).toBe(false);
});

test("clicking the chip does not open the day, while the day button resets the queue", async () => {
  let opened = 0;
  render(<Harness snap={triage} onToggle={() => (opened += 1)} />);
  await click("1 de 3 na fila; clique para ver o próximo");
  await click("2 de 3 na fila; clique para ver o próximo");
  expect(opened).toBe(0);
  await click("resumo");
  expect(opened).toBe(1);
  expect(screen.getByTestId("view").textContent).toBe("code");
});

test("a new item in the queue starts the counter over", async () => {
  const { rerender } = render(<Harness snap={triage} />);
  await click("1 de 3 na fila; clique para ver o próximo");
  expect(screen.getByTestId("view").textContent).toBe("meeting");
  rerender(<Harness snap={{ ...triage, code: { ...code, value: "771204", at: NOW + 1_000 } }} />);
  expect(screen.getByTestId("view").textContent).toBe("code");
  expect(document.querySelector("[data-pill-queue]")?.textContent).toBe("1/3›");
});
