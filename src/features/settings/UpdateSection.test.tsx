import { afterEach, beforeEach, expect, mock, test } from "bun:test";
import { act } from "react";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";

let check: () => Promise<unknown>;
let install: () => Promise<unknown>;
const calls: string[] = [];
const insecureArgs: unknown[] = [];
let progress: ((e: { payload: unknown }) => void) | null = null;

mock.module("@tauri-apps/api/core", () => ({
  invoke: (cmd: string, args?: { insecure?: boolean }) => {
    if (cmd === "strip_config_get") return Promise.resolve(null);
    calls.push(cmd);
    insecureArgs.push(args?.insecure);
    return cmd === "update_check" ? check() : install();
  },
}));
mock.module("@tauri-apps/api/event", () => ({
  // Mocks are process-wide: AlertWindow imports `emit` from the same module.
  emit: () => Promise.resolve(),
  listen: (event: string, cb: (e: { payload: unknown }) => void) => {
    if (event === "canto://update-progress") progress = cb;
    return Promise.resolve(() => {});
  },
}));

const { default: UpdateSection } = await import("./UpdateSection");

const newer = { current: "0.1.0", latest: "0.2.0", available: true, notes: "Correções no clipboard", date: "2026-09-18" };

async function show() {
  render(<UpdateSection />);
  await act(async () => {});
}

beforeEach(() => {
  calls.length = 0;
  insecureArgs.length = 0;
  progress = null;
  check = () => Promise.resolve(newer);
  install = () => new Promise(() => {});
});
afterEach(cleanup);

test("shows the installed and the newest published version side by side", async () => {
  await show();
  expect(screen.getByText("versão instalada").nextElementSibling?.textContent).toBe("0.1.0");
  expect(screen.getByText("última publicada").nextElementSibling?.textContent).toBe("0.2.0 · 18/09/2026");
  expect(screen.getByText("Correções no clipboard")).toBeDefined();
});

test("formats full ISO timestamps cleanly when present in release metadata", async () => {
  check = () => Promise.resolve({ ...newer, date: "2026-09-18T14:30:00Z" });
  await show();
  expect(screen.getByText("última publicada").nextElementSibling?.textContent).toBe("0.2.0 · 18/09/2026");
});

test("the release notes show as plain sentences: the card has no Markdown to render", async () => {
  check = () =>
    Promise.resolve({
      ...newer,
      notes: "✨ 1 novidade\n\n## ✨ Novidades\n\n- **alert** · Adiar em botão único ([#61](https://github.com/o/r/pull/61))\n\n## ⬇️ Baixar\n\n| a | b |",
    });
  await show();
  const card = screen.getByText(/Adiar em botão único/);
  expect(card.textContent).toBe("✨ 1 novidade\n✨ Novidades\n• alert · Adiar em botão único (#61)");
});

test("up to date still names the published version and offers no install", async () => {
  check = () => Promise.resolve({ ...newer, current: "0.2.0", available: false, notes: "", date: null });
  await show();
  expect(screen.getByText("última publicada").nextElementSibling?.textContent).toBe("0.2.0");
  expect(screen.getByText("Você está na versão mais recente.")).toBeDefined();
  expect(screen.queryByRole("button", { name: /atualizar para/ })).toBeNull();
});

test("a failed check says why and can be retried without leaving the tab", async () => {
  check = () => Promise.reject("nenhuma versão publicada foi encontrada");
  await show();
  expect(screen.getByRole("alert").textContent).toStartWith("Não foi possível verificar:");
  check = () => Promise.resolve(newer);
  await act(async () => {
    fireEvent.click(screen.getByRole("button", { name: "verificar agora" }));
  });
  expect(screen.queryByRole("alert")).toBeNull();
  expect(calls.filter((c) => c === "update_check").length).toBe(2);
});

test("installing shows download progress from the backend", async () => {
  await show();
  await act(async () => {
    fireEvent.click(screen.getByRole("button", { name: "atualizar para 0.2.0 e reiniciar" }));
  });
  await act(async () => progress?.({ payload: { downloaded: 450, total: 1000 } }));
  expect(screen.getByRole("button", { name: "baixando… 45%" }).hasAttribute("disabled")).toBe(true);
  expect(calls).toContain("update_install");
});

test("a rejected signature is reported and the user can try again", async () => {
  install = () => Promise.reject({ kind: "signature", detail: "invalid signature" });
  await show();
  await act(async () => {
    fireEvent.click(screen.getByRole("button", { name: "atualizar para 0.2.0 e reiniciar" }));
  });
  const alert = screen.getByRole("alert").textContent ?? "";
  expect(alert).toStartWith("A atualização não foi instalada: O instalador baixado não confere com a assinatura do projeto e foi descartado.");
  // A tampered installer must never be offered the certificate bypass.
  expect(screen.queryByRole("button", { name: "tentar uma vez sem validar o certificado" })).toBeNull();
  expect(screen.getByRole("button", { name: "atualizar para 0.2.0 e reiniciar" }).hasAttribute("disabled")).toBe(false);
});

const certFailure = { kind: "certificate", detail: "invalid peer certificate: UnknownIssuer" };

test("a certificate failure names the likely cause, shows the risk and retries once without validating", async () => {
  check = () => Promise.reject(certFailure);
  await show();
  expect(screen.getByRole("alert").textContent).toContain("VPN, proxy corporativo ou antivírus");
  expect(screen.getByText(/só tente isso numa rede em que você confia/)).toBeDefined();
  expect(screen.getByText("invalid peer certificate: UnknownIssuer")).toBeDefined();
  expect(insecureArgs).toEqual([false]);
  check = () => Promise.resolve(newer);
  await act(async () => {
    fireEvent.click(screen.getByRole("button", { name: "tentar uma vez sem validar o certificado" }));
  });
  expect(insecureArgs).toEqual([false, true]);
  expect(screen.getByText("Esta tentativa ignora o certificado do servidor; a próxima verificação volta ao normal.")).toBeDefined();
  // The consent follows this update into its install, and only until the next plain check.
  await act(async () => {
    fireEvent.click(screen.getByRole("button", { name: "atualizar para 0.2.0 e reiniciar" }));
  });
  expect(insecureArgs).toEqual([false, true, true]);
});

test("a plain check after the opt-in validates the certificate again", async () => {
  check = () => Promise.reject(certFailure);
  await show();
  check = () => Promise.resolve(newer);
  await act(async () => {
    fireEvent.click(screen.getByRole("button", { name: "tentar uma vez sem validar o certificado" }));
  });
  await act(async () => {
    fireEvent.click(screen.getByRole("button", { name: "verificar agora" }));
  });
  expect(insecureArgs.at(-1)).toBe(false);
  expect(screen.queryByText(/ignora o certificado do servidor/)).toBeNull();
});

test("a failed install over a bad certificate retries the install, not the check", async () => {
  install = () => Promise.reject(certFailure);
  await show();
  await act(async () => {
    fireEvent.click(screen.getByRole("button", { name: "atualizar para 0.2.0 e reiniciar" }));
  });
  install = () => new Promise(() => {});
  await act(async () => {
    fireEvent.click(screen.getByRole("button", { name: "tentar uma vez sem validar o certificado" }));
  });
  expect(calls.slice(-2)).toEqual(["update_install", "update_install"]);
  expect(insecureArgs.at(-1)).toBe(true);
});

test("other network causes are explained without offering the bypass", async () => {
  check = () => Promise.reject({ kind: "dns", detail: "dns error" });
  await show();
  expect(screen.getByRole("alert").textContent).toContain("(DNS)");
  expect(screen.queryByRole("button", { name: "tentar uma vez sem validar o certificado" })).toBeNull();
});
