import { afterEach, expect, test } from "bun:test";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { useMenu } from "./useMenu";

function Menu({ onPick }: { onPick: () => void }) {
  const { open, setOpen, root, button, pick, onKeyDown } = useMenu();
  return (
    <div ref={root} onKeyDown={onKeyDown}>
      <button ref={button} onClick={() => setOpen(!open)}>
        mais
      </button>
      {open && (
        <div role="menu">
          <button role="menuitem" disabled>
            indisponível
          </button>
          <button role="menuitem" onClick={pick(onPick)}>
            copiar
          </button>
          <button role="menuitem">atualizar</button>
        </div>
      )}
    </div>
  );
}
afterEach(cleanup);
const focused = () => document.activeElement?.textContent;
const press = (key: string) => fireEvent.keyDown(document.activeElement!, { key });

test("a menu opens on the first item that can be used and the arrows go around", () => {
  render(<Menu onPick={() => {}} />);
  fireEvent.click(screen.getByText("mais"));
  expect(focused()).toBe("copiar");
  press("ArrowUp");
  expect(focused()).toBe("atualizar");
  press("Home");
  expect(focused()).toBe("copiar");
});

test("Escape, Tab and a pick close it and give focus back to the button; a click outside only closes", () => {
  let picked = 0;
  render(<Menu onPick={() => picked++} />);
  for (const leave of [() => press("Escape"), () => press("Tab"), () => fireEvent.click(screen.getByText("copiar"))]) {
    fireEvent.click(screen.getByText("mais"));
    leave();
    expect(screen.queryByRole("menu") === null).toBe(true);
    expect(focused()).toBe("mais");
  }
  expect(picked).toBe(1);
  fireEvent.click(screen.getByText("mais"));
  fireEvent.pointerDown(document.body);
  expect(screen.queryByRole("menu") === null).toBe(true);
});
