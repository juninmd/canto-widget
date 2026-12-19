import { afterEach, beforeEach, expect, mock, test } from "bun:test";
import { act } from "react";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import type { HarnessView } from "../../lib/api";

const calls: { cmd: string; args: Record<string, unknown> }[] = [];
mock.module("@tauri-apps/api/core", () => ({
  invoke: (cmd: string, args: Record<string, unknown> = {}) => {
    calls.push({ cmd, args });
    return Promise.resolve(null);
  },
}));

const { default: AgentCard } = await import("./AgentCard");

const release = (notes: string) => ({
  tag: "v2.1.0",
  name: "v2.1.0",
  published_at: "2026-10-16T20:53:06Z",
  url: "https://github.com/acme/codex/releases/tag/v2.1.0",
  notes,
});

const view = (extra: Partial<HarnessView> = {}): HarnessView => ({
  id: "codex",
  name: "Codex CLI",
  repo: "acme/codex",
  site: "https://github.com/acme/codex",
  install_tool: "npm",
  install_command: "npm install -g codex",
  installed: true,
  path: "/opt/bin/codex",
  release: release("## Novidades\n\n- **corrige** o parser\n- nova flag\n- terceira linha"),
  error: null,
  ...extra,
});

let copied = "";
let clipboardFails = false;

beforeEach(() => {
  calls.length = 0;
  copied = "";
  clipboardFails = false;
  Object.defineProperty(navigator, "clipboard", {
    configurable: true,
    value: {
      writeText: async (text: string) => {
        if (clipboardFails) throw new Error("negado");
        copied = text;
      },
    },
  });
});
afterEach(cleanup);

test("shows the installed badge, binary path, release, command and sanitized expandable notes", () => {
  render(
    <ul>
      <AgentCard view={view({ release: release("## Novidades\n\n- **corrige** <b>o parser</b>\n- veja [site](https://evil.example)\n- terceira linha") })} onError={() => {}} />
    </ul>,
  );
  expect(screen.getByText("Codex CLI")).toBeTruthy();
  expect(screen.getByText("instalado")).toBeTruthy();
  expect(screen.getByText("binário em /opt/bin/codex")).toBeTruthy();
  expect(screen.getByTitle("última versão v2.1.0").textContent).toBe("v2.1.0");
  expect(screen.getByText("npm install -g codex")).toBeTruthy();

  const toggle = screen.getByRole("button", { name: "Ver notas" });
  expect(toggle.getAttribute("aria-expanded")).toBe("false");
  expect(screen.queryByText(/terceira linha/)).toBeNull();
  expect(screen.queryByText(/evil\.example/)).toBeNull();
  expect(document.querySelector("script, b")).toBeNull();

  fireEvent.click(toggle);
  expect(toggle.getAttribute("aria-expanded")).toBe("true");
  expect(screen.getByText(/terceira linha/)).toBeTruthy();
  expect(screen.getByText(/corrige o parser/)).toBeTruthy();
  expect(screen.queryByText(/evil\.example/)).toBeNull();
});

test("a missing CLI shows the not-installed badge and can copy the install command", async () => {
  const errors: string[] = [];
  render(
    <ul>
      <AgentCard view={view({ installed: false, path: null, release: null, id: "aider" })} onError={(m) => errors.push(m)} />
    </ul>,
  );
  expect(screen.getByText("não instalado")).toBeTruthy();
  expect(screen.queryByText(/binário em/)).toBeNull();
  expect(screen.getByText("sem release publicada no GitHub")).toBeTruthy();
  await act(async () => {
    fireEvent.click(screen.getByRole("button", { name: "Copiar comando de instalação" }));
  });
  expect(copied).toBe("npm install -g codex");
  expect(screen.getByTitle("Comando copiado")).toBeTruthy();
  expect(errors).toEqual([]);
});

test("a denied clipboard and a failed open are reported through onError", async () => {
  clipboardFails = true;
  const errors: string[] = [];
  render(
    <ul>
      <AgentCard view={view()} onError={(m) => errors.push(m)} />
    </ul>,
  );
  await act(async () => {
    fireEvent.click(screen.getByRole("button", { name: "Copiar comando de instalação" }));
  });
  expect(errors).toContain("Não foi possível copiar o comando");

  render(
    <ul>
      <AgentCard view={view({ id: "other" })} onError={(m) => errors.push(m)} />
    </ul>,
  );
  await act(async () => {
    fireEvent.click(screen.getAllByRole("button", { name: "Abrir release" })[0]);
  });
  expect(calls.find((c) => c.cmd === "open_link")?.args).toEqual({ url: "https://github.com/acme/codex/releases/tag/v2.1.0" });
});

test("per-agent errors are alerts, and unsafe release links are not opened", () => {
  const errors: string[] = [];
  render(
    <ul>
      <AgentCard
        view={view({ error: "sem resposta do GitHub", release: { ...release(""), url: "javascript:alert(1)" } })}
        onError={(m) => errors.push(m)}
      />
    </ul>,
  );
  expect(screen.getByRole("alert").textContent).toBe("sem resposta do GitHub");
  expect(screen.queryByRole("button", { name: "Abrir release" })).toBeNull();
  expect(screen.queryByRole("button", { name: "Abrir site" })).toBeTruthy();
  fireEvent.click(screen.getByRole("button", { name: "Abrir site" }));
  expect(calls.find((c) => c.cmd === "open_link")?.args).toEqual({ url: "https://github.com/acme/codex" });
});
