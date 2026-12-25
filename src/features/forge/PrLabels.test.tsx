import { expect, mock, test } from "bun:test";
import { act } from "react";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import PrLabels from "./PrLabels";
import type { PrBackend } from "./prApi";

const flush = async () => {
  for (let i = 0; i < 4; i++) await act(async () => {});
};

// A failed repoLabels fetch must not be cached as "no labels": reopening the picker retries it.
test("retries the repository labels after a failed fetch when the picker is reopened", async () => {
  const repoLabels = mock()
    .mockRejectedValueOnce(new Error("boom"))
    .mockResolvedValueOnce([{ name: "bug", color: "d73a4a" }]);
  const back = { repoLabels } as unknown as PrBackend;
  render(<PrLabels back={back} labels={[]} onChanged={() => {}} />);

  fireEvent.click(screen.getByRole("button", { name: /./, expanded: false }));
  await flush();
  expect(repoLabels).toHaveBeenCalledTimes(1);
  expect(screen.getByRole("alert").textContent).toContain("boom");

  fireEvent.click(screen.getByRole("button", { name: /./, expanded: true }));
  await flush();
  fireEvent.click(screen.getByRole("button", { name: /./, expanded: false }));
  await flush();
  expect(repoLabels).toHaveBeenCalledTimes(2);
  expect(screen.getByText("bug")).toBeTruthy();
  cleanup();
});

test("the label filter finds an accented label typed without the accent", async () => {
  const back = { repoLabels: () => Promise.resolve([{ name: "Documentação", color: "0075ca" }, { name: "bug", color: "d73a4a" }]) } as unknown as PrBackend;
  render(<PrLabels back={back} labels={[]} onChanged={() => {}} />);
  fireEvent.click(screen.getByRole("button", { name: /./, expanded: false }));
  await flush();
  fireEvent.change(screen.getByRole("textbox"), { target: { value: "documentacao" } });
  expect(screen.queryAllByRole("checkbox").length).toBe(1);
  expect(screen.queryByText("Documentação") !== null).toBe(true);
  cleanup();
});
