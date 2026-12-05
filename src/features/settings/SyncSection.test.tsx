import { afterEach, beforeEach, expect, mock, test } from "bun:test";
import { act } from "react";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";

let responses: Record<string, () => Promise<unknown>> = {};

mock.module("@tauri-apps/api/core", () => ({
  invoke: (cmd: string) => (responses[cmd] ?? (() => Promise.resolve(null)))(),
}));

const { default: SyncSection } = await import("./SyncSection");

async function open(onError = (_: string) => {}) {
  render(<SyncSection onError={onError} />);
  await act(async () => Promise.resolve());
}

beforeEach(() => {
  responses = { sync_get: () => Promise.resolve(null) };
});

afterEach(cleanup);

test("without a folder configured, only 'escolher pasta' is offered", async () => {
  await open();
  expect(screen.getByText("nenhuma pasta escolhida")).toBeTruthy();
  expect(screen.getByText("escolher pasta")).toBeTruthy();
  expect(screen.queryByText("sincronizar agora")).toBeNull();
});

test("a configured folder shows its path and the sync/stop actions", async () => {
  responses.sync_get = () => Promise.resolve("D:\\Dropbox\\canto");
  await open();
  expect(screen.getByText("D:\\Dropbox\\canto")).toBeTruthy();
  expect(screen.getByText("sincronizar agora")).toBeTruthy();
});

test("cancelling the folder dialog changes nothing", async () => {
  responses.sync_set_folder = () => Promise.resolve(null);
  await open();
  await act(async () => {
    fireEvent.click(screen.getByText("escolher pasta"));
  });
  expect(screen.getByText("nenhuma pasta escolhida")).toBeTruthy();
});

test("'sincronizar agora' reports the merge result, or that there was nothing new", async () => {
  responses.sync_get = () => Promise.resolve("D:\\Dropbox\\canto");
  responses.sync_now = () => Promise.resolve({ tasks: 4, notes: 1 });
  await open();
  await act(async () => {
    fireEvent.click(screen.getByText("sincronizar agora"));
  });
  expect(screen.getByText(/4 tarefas e 1 notas/)).toBeTruthy();
});

test("'parar' clears the folder and hides the sync actions again", async () => {
  responses.sync_get = () => Promise.resolve("D:\\Dropbox\\canto");
  responses.sync_clear = () => Promise.resolve(null);
  await open();
  fireEvent.click(screen.getByText("parar"));
  await act(async () => {
    fireEvent.click(screen.getByText("sim, parar"));
  });
  expect(screen.getByText("nenhuma pasta escolhida")).toBeTruthy();
  expect(screen.queryByText("sincronizar agora")).toBeNull();
});

test("'parar' asks first; Esc keeps the folder and puts focus back on 'parar'", async () => {
  responses.sync_get = () => Promise.resolve("D:\\Dropbox\\canto");
  let cleared = false;
  responses.sync_clear = () => {
    cleared = true;
    return Promise.resolve(null);
  };
  await open();
  fireEvent.click(screen.getByText("parar"));
  expect(screen.getByText("parar de sincronizar? a pasta e os arquivos nela ficam como estão")).toBeTruthy();
  expect(document.activeElement?.textContent).toBe("cancelar");
  fireEvent.keyDown(document.activeElement!, { key: "Escape" });
  expect(cleared).toBe(false);
  expect(screen.getByText("D:\\Dropbox\\canto")).toBeTruthy();
  expect(document.activeElement?.textContent).toBe("parar");
});

test("starting 'sincronizar agora' while 'parar' is asking closes the question, so 'sim' can't run alongside it", async () => {
  responses.sync_get = () => Promise.resolve("D:\\Dropbox\\canto");
  let finish: (v: unknown) => void = () => {};
  responses.sync_now = () => new Promise((r) => (finish = r));
  let cleared = false;
  responses.sync_clear = () => {
    cleared = true;
    return Promise.resolve(null);
  };
  await open();
  fireEvent.click(screen.getByText("parar"));
  await act(async () => {
    fireEvent.click(screen.getByText("sincronizar agora"));
  });
  expect(screen.queryByText("sim, parar")).toBeNull();
  expect((screen.getByText("parar").closest("button") as HTMLButtonElement).disabled).toBe(true);
  await act(async () => finish(null));
  expect(cleared).toBe(false);
  expect(screen.queryByText("sim, parar")).toBeNull();
  expect((screen.getByText("parar").closest("button") as HTMLButtonElement).disabled).toBe(false);
});

const ok = { lastExportOkAt: Date.now() - 5 * 60_000, lastExportError: null, lastMergeOkAt: null, lastMergeError: null, consecutiveFailures: 0 };

test("a healthy folder shows how long ago it last synced", async () => {
  responses.sync_get = () => Promise.resolve("D:\\Dropbox\\canto");
  responses.sync_status = () => Promise.resolve(ok);
  await open();
  expect(screen.getByRole("status").textContent).toBe("Última sincronização: há 5 min");
});

test("choosing a folder refreshes the sync status in place, without remounting", async () => {
  let folder: string | null = null;
  let statusReads = 0;
  responses.sync_get = () => Promise.resolve(folder);
  responses.sync_set_folder = () => {
    folder = "D:\\Dropbox\\canto";
    return Promise.resolve(folder);
  };
  responses.sync_status = () => Promise.resolve(statusReads++ === 0 ? null : ok);
  await open();
  const chooseButton = screen.getByText("escolher pasta");
  await act(async () => {
    fireEvent.click(chooseButton);
  });
  expect(screen.getByRole("status").textContent).toBe("Última sincronização: há 5 min");
  expect(screen.getByText("trocar pasta")).toBe(chooseButton);
});

test("an unavailable folder shows the error as text", async () => {
  responses.sync_get = () => Promise.resolve("D:\\Dropbox\\canto");
  responses.sync_status = () =>
    Promise.resolve({ ...ok, lastExportError: "pasta indisponível", consecutiveFailures: 3 });
  await open();
  expect(screen.getByRole("status").textContent).toContain("pasta indisponível");
  expect(screen.getByRole("status").textContent).toContain("3 falhas");
});
