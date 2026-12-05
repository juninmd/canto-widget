import { afterEach, expect, mock, test } from "bun:test";
import { act } from "react";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";

mock.module("@tauri-apps/api/core", () => ({
  invoke: (cmd: string, args: { id?: string }) => {
    if (cmd === "mcp_agent_token") return Promise.resolve(`canto_agent_${args.id}`);
    return Promise.resolve(null);
  },
}));

const { default: McpConnect } = await import("./McpConnect");

const X = { id: "x", name: "Codex", read_only: false };
const Y = { id: "y", name: "Cursor", read_only: false };
const view = (agents: typeof X[]) => ({
  enabled: true, running: true, port: 47615, endpoint: "http://127.0.0.1:47615/mcp", error: null,
  perms: {} as never, agents,
});

afterEach(() => cleanup());

test("removing the selected agent falls back to the shared token: the select and the copied config stop using its token", async () => {
  let copied = "";
  Object.defineProperty(navigator, "clipboard", { value: { writeText: async (v: string) => void (copied = v) }, configurable: true });
  const { rerender } = render(<McpConnect view={view([X, Y])} token="canto_tok" />);
  await act(async () => {});
  fireEvent.change(screen.getByRole("combobox"), { target: { value: "x" } });
  await act(async () => {});
  expect((screen.getByRole("combobox") as HTMLSelectElement).value).toBe("x");

  rerender(<McpConnect view={view([Y])} token="canto_tok" />);
  await act(async () => {});
  expect((screen.getByRole("combobox") as HTMLSelectElement).value).toBe("default");
  expect(document.querySelector("pre")?.textContent?.includes("canto_agent_x") === false).toBe(true);

  await act(async () => {
    fireEvent.click(screen.getByLabelText("copiar configuração Claude Code"));
  });
  expect(copied).toContain("Bearer canto_tok");
  expect(copied.includes("canto_agent_x") === false).toBe(true);
});
