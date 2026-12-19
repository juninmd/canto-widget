import { afterEach, expect, test } from "bun:test";
import { useState } from "react";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import useModalFocus from "./useModalFocus";

afterEach(cleanup);

function Host({ ignoreEscapeInField = false }: { ignoreEscapeInField?: boolean }) {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);
  return (
    <>
      <button type="button" onClick={() => setOpen(true)}>
        abrir
      </button>
      {open && <Dialog onClose={close} ignoreEscapeInField={ignoreEscapeInField} />}
    </>
  );
}

function Dialog({ onClose, ignoreEscapeInField }: { onClose: () => void; ignoreEscapeInField: boolean }) {
  const ref = useModalFocus<HTMLDivElement>({ onClose, ignoreEscapeInField });
  return (
    <div ref={ref} role="dialog" aria-modal="true" aria-label="teste">
      <button type="button">primeiro</button>
      <textarea aria-label="campo" />
      <button type="button">último</button>
    </div>
  );
}

test("focus lands on the first control, Tab and Shift+Tab stay trapped, and closing restores the opener", () => {
  render(<Host />);
  const opener = screen.getByRole("button", { name: "abrir" });
  opener.focus();
  fireEvent.click(opener);

  const dialog = screen.getByRole("dialog", { name: "teste" });
  const first = screen.getByRole("button", { name: "primeiro" });
  const last = screen.getByRole("button", { name: "último" });
  expect(document.activeElement).toBe(first);

  last.focus();
  fireEvent.keyDown(last, { key: "Tab" });
  expect(document.activeElement).toBe(first);

  first.focus();
  fireEvent.keyDown(first, { key: "Tab", shiftKey: true });
  expect(document.activeElement).toBe(last);

  dialog.focus();
  fireEvent.keyDown(dialog, { key: "Tab" });
  expect(document.activeElement).toBe(first);

  fireEvent.keyDown(window, { key: "Escape" });
  expect(screen.queryByRole("dialog")).toBeNull();
  expect(document.activeElement).toBe(opener);
});

test("ignoring Escape in a field lets editors keep it while Esc still closes elsewhere", () => {
  render(<Host ignoreEscapeInField />);
  fireEvent.click(screen.getByRole("button", { name: "abrir" }));
  const field = screen.getByLabelText("campo");
  field.focus();
  fireEvent.keyDown(field, { key: "Escape" });
  expect(screen.getByRole("dialog")).toBeTruthy();

  const last = screen.getByRole("button", { name: "último" });
  last.focus();
  fireEvent.keyDown(last, { key: "Escape" });
  expect(screen.queryByRole("dialog")).toBeNull();
});
