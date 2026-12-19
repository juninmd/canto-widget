import { afterEach, expect, test } from "bun:test";
import { useState } from "react";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import SearchField from "./SearchField";

function Demo({ onArrowDown = () => {} }: { onArrowDown?: () => void }) {
  const [value, setValue] = useState("");
  return (
    <SearchField
      value={value}
      onChange={setValue}
      label="buscar itens"
      placeholder="buscar"
      compact
      maxLength={20}
      onArrowDown={onArrowDown}
      footer={<p role="status">{value ? "filtrando" : ""}</p>}
    />
  );
}

afterEach(cleanup);

test("Esc clears a non-empty search, the clear button clears and refocuses, and Down enters the list", () => {
  let downs = 0;
  render(<Demo onArrowDown={() => downs++} />);
  const box = screen.getByRole("searchbox", { name: "buscar itens" }) as HTMLInputElement;
  expect(box.type).toBe("search");
  expect(box.maxLength).toBe(20);
  expect(screen.getByRole("status").textContent).toBe("");

  fireEvent.change(box, { target: { value: "café" } });
  expect(box.value).toBe("café");
  expect(screen.getByRole("status").textContent).toBe("filtrando");

  fireEvent.keyDown(box, { key: "ArrowDown" });
  expect(downs).toBe(1);

  fireEvent.keyDown(box, { key: "Escape" });
  expect(box.value).toBe("");

  fireEvent.change(box, { target: { value: "chá" } });
  fireEvent.click(screen.getByRole("button", { name: "limpar busca" }));
  expect(box.value).toBe("");
  expect(document.activeElement).toBe(box);
});
