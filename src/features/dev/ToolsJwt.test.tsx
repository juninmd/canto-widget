import { afterEach, expect, test } from "bun:test";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { t } from "../../i18n";
import ToolJwt from "./ToolsJwt";
import { encodeText, signJwt } from "./tools";

const VERIFIED = t("dev.jwt.verified");
const UNVERIFIABLE = t("dev.jwt.unverifiable");

test("clearing the secret after a verified token shows the token as unverifiable, not still valid", async () => {
  const token = await signJwt({ alg: "HS256", typ: "JWT" }, { sub: "1" }, "segredo");
  render(<ToolJwt />);

  fireEvent.change(document.getElementById("dev-jwt") as HTMLTextAreaElement, { target: { value: token } });
  fireEvent.change(document.getElementById("dev-jwt-secret") as HTMLInputElement, { target: { value: "segredo" } });
  await waitFor(() => expect(screen.queryByText(VERIFIED) !== null).toBe(true));

  // WebCrypto rejects a zero-length HMAC key, so verification throws instead of answering.
  fireEvent.change(document.getElementById("dev-jwt-secret") as HTMLInputElement, { target: { value: "" } });
  await waitFor(() => expect(screen.queryByText(UNVERIFIABLE) !== null).toBe(true));
  expect(screen.queryByText(VERIFIED) === null).toBe(true);

});

const type = (id: string, value: string) => fireEvent.change(document.getElementById(id) as HTMLElement, { target: { value } });

test("a 64-bit id in a claim is shown digit by digit, not rounded", () => {
  render(<ToolJwt />);
  type("dev-jwt", `${encodeText('{"alg":"HS256"}', true)}.${encodeText('{"sub":123456789012345678901,"iat":1.7e9}', true)}.x`);
  expect(screen.queryByText("123456789012345678901") !== null).toBe(true);
  // A date written another way is still a date.
  expect(screen.queryByText(new Date(1.7e12).toLocaleString("pt-BR")) !== null).toBe(true);
});

test("signing keeps a 64-bit id as typed, also after a quick expiry rewrites the payload", async () => {
  render(<ToolJwt />);
  fireEvent.click(screen.getByRole("button", { name: t("dev.jwt.encode") }));
  type("dev-jwt-payload", '{"sub":123456789012345678901}');
  type("dev-jwt-secret-enc", "segredo");
  const body = encodeText('{"sub":123456789012345678901}', true);
  await waitFor(() => expect(document.body.textContent?.includes(`.${body}.`)).toBe(true));
  fireEvent.click(screen.getByRole("button", { name: t("dev.jwt.exp.1h") }));
  expect((document.getElementById("dev-jwt-payload") as HTMLTextAreaElement).value).toContain("123456789012345678901");
});

afterEach(() => {
  cleanup();
});
