import { afterEach, beforeEach, expect, test } from "bun:test";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { t } from "../../i18n";
import DevTools, { TOOLS } from "./DevTools";
import { parseInstant } from "./tools";

beforeEach(() => localStorage.clear());
afterEach(cleanup);

test("tool tabs wrap all nine tools, keep roving focus and remember the choice", () => {
  const { unmount } = render(<DevTools />);
  const tabs = screen.getAllByRole("tab");
  expect(tabs.map((el) => el.textContent)).toEqual(TOOLS.map((tool) => t(`dev.tool.${tool}`)));
  expect(tabs[0].getAttribute("aria-selected")).toBe("true");
  expect(screen.getByRole("tabpanel").getAttribute("aria-labelledby")).toBe("dev-tool-tab-json");
  expect(screen.getByText(t("dev.tool.note"))).toBeTruthy();

  const json = screen.getByRole("tab", { name: t("dev.tool.json") });
  json.focus();
  fireEvent.keyDown(json, { key: "ArrowRight" });
  const jwt = screen.getByRole("tab", { name: t("dev.tool.jwt") });
  expect(jwt.getAttribute("aria-selected")).toBe("true");
  expect(document.activeElement?.id).toBe("dev-tool-tab-jwt");
  expect(screen.getByRole("tabpanel").getAttribute("aria-labelledby")).toBe("dev-tool-tab-jwt");
  expect(localStorage.getItem("canto.devTool")).toBe("jwt");

  fireEvent.keyDown(jwt, { key: "End" });
  expect(screen.getByRole("tab", { name: t("dev.tool.diff") }).getAttribute("aria-selected")).toBe("true");
  fireEvent.keyDown(screen.getByRole("tab", { name: t("dev.tool.diff") }), { key: "ArrowRight" });
  expect(screen.getByRole("tab", { name: t("dev.tool.json") }).getAttribute("aria-selected")).toBe("true");

  unmount();
  render(<DevTools />);
  expect(screen.getByRole("tab", { name: t("dev.tool.json") }).getAttribute("aria-selected")).toBe("true");
});

test("JSON, Base64 and URL tools show valid, invalid and decoded states", () => {
  render(<DevTools />);
  const json = document.getElementById("dev-json") as HTMLTextAreaElement;

  fireEvent.change(json, { target: { value: '{"b":1,"a":{"c":[1,2]}}' } });
  expect(screen.getByText(t("dev.json.valid"))).toBeTruthy();
  expect(screen.getByText(t("dev.json.chars", { n: 23 }))).toBeTruthy();
  expect(document.querySelector("pre")?.textContent).toContain('"b": 1');
  fireEvent.change(document.getElementById("dev-json-path") as HTMLInputElement, { target: { value: "a.c" } });
  expect(screen.getByText("[1,2]")).toBeTruthy();
  fireEvent.click(screen.getByRole("button", { name: t("dev.json.minify") }));
  expect(document.querySelector("pre")?.textContent).toBe('{"b":1,"a":{"c":[1,2]}}');
  fireEvent.change(json, { target: { value: "{" } });
  expect(screen.getByText(/JSON inválido/)).toBeTruthy();

  fireEvent.click(screen.getByRole("tab", { name: t("dev.tool.base64") }));
  fireEvent.change(document.getElementById("dev-b64") as HTMLTextAreaElement, { target: { value: "Canto Widget" } });
  expect(screen.getByText("Q2FudG8gV2lkZ2V0")).toBeTruthy();
  const urlSafe = screen.getByRole("checkbox") as HTMLInputElement;
  expect(urlSafe.checked).toBe(false);
  fireEvent.click(urlSafe);
  expect(urlSafe.checked).toBe(true);
  fireEvent.change(document.getElementById("dev-b64") as HTMLTextAreaElement, { target: { value: "a?b" } });
  expect(screen.getByText("YT9i")).toBeTruthy();

  fireEvent.click(screen.getByRole("tab", { name: t("dev.tool.url") }));
  const url = document.getElementById("dev-url") as HTMLTextAreaElement;
  fireEvent.change(url, { target: { value: "https://exemplo.dev/api?tag=um&tag=dois#topo" } });
  expect(screen.getByText(t("dev.url.params", { n: 2 }))).toBeTruthy();
  expect(screen.getByText("exemplo.dev")).toBeTruthy();
  expect(screen.getByText("dois")).toBeTruthy();
  expect(screen.getByText(t("dev.url.encoded"))).toBeTruthy();
  fireEvent.change(url, { target: { value: "exemplo.dev/api" } });
  expect(screen.getByText(t("dev.url.invalid"))).toBeTruthy();
});

test("time, regex, diff, UUID and hash tools keep their live interactions", async () => {
  render(<DevTools />);

  fireEvent.click(screen.getByRole("tab", { name: t("dev.tool.time") }));
  const time = document.getElementById("dev-time") as HTMLInputElement;
  fireEvent.change(time, { target: { value: "1762000000" } });
  expect(screen.getByText(t("dev.time.seconds"))).toBeTruthy();
  expect(screen.getByText(new Date(parseInstant("1762000000")!).toISOString())).toBeTruthy();
  fireEvent.click(screen.getByRole("button", { name: t("dev.time.plus1d") }));
  expect(time.value).toBe("1762086400");
  fireEvent.change(time, { target: { value: "não é data" } });
  expect(screen.getByText(t("dev.time.invalid"))).toBeTruthy();

  fireEvent.click(screen.getByRole("tab", { name: t("dev.tool.regex") }));
  fireEvent.change(document.getElementById("dev-re") as HTMLInputElement, { target: { value: "(\\w+)@(\\w+)" } });
  fireEvent.change(document.getElementById("dev-re-text") as HTMLTextAreaElement, { target: { value: "ana@exemplo bia@exemplo" } });
  expect(screen.getByText(t("dev.re.matches", { n: 2 }))).toBeTruthy();
  expect(document.querySelectorAll("mark")).toHaveLength(2);
  fireEvent.change(document.getElementById("dev-re") as HTMLInputElement, { target: { value: "(" } });
  expect(screen.getByText(/Expressão inválida/)).toBeTruthy();

  fireEvent.click(screen.getByRole("tab", { name: t("dev.tool.diff") }));
  fireEvent.change(document.getElementById("dev-diff-a") as HTMLTextAreaElement, { target: { value: "porta=3000\nhost=localhost" } });
  fireEvent.change(document.getElementById("dev-diff-b") as HTMLTextAreaElement, { target: { value: "porta=3001\nhost=localhost\ndebug=true" } });
  expect(screen.getByText("+2")).toBeTruthy();
  expect(screen.getByText("−1")).toBeTruthy();
  expect(screen.getByText("+ debug=true")).toBeTruthy();

  fireEvent.click(screen.getByRole("tab", { name: t("dev.tool.uuid") }));
  expect(screen.getByText(t("dev.uuid.empty"))).toBeTruthy();
  fireEvent.click(screen.getAllByRole("button", { name: t("dev.uuid.make") })[0]);
  expect(screen.queryByText(t("dev.uuid.empty"))).toBeNull();
  expect(screen.getAllByText(/[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}/)).toHaveLength(5);

  fireEvent.click(screen.getByRole("tab", { name: t("dev.tool.hash") }));
  fireEvent.change(document.getElementById("dev-hash") as HTMLTextAreaElement, { target: { value: "canto" } });
  await waitFor(() => expect(screen.getByText("SHA-256")).toBeTruthy());
  expect(screen.getByText("SHA-1")).toBeTruthy();
});
