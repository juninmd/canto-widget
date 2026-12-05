import { afterEach, expect, test } from "bun:test";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { t } from "../../i18n";
import ToolJwt from "./ToolsJwt";
import { signJwt } from "./tools";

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

afterEach(() => {
  cleanup();
});
