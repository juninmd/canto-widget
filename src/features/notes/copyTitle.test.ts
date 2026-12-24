import { expect, test } from "bun:test";
import { copyTitle } from "./copyTitle";

test("a copy appends the suffix and stays within the title limit", () => {
  expect(copyTitle("wifi", " (cópia)")).toBe("wifi (cópia)");
  const long = copyTitle("é".repeat(400), " (cópia)");
  expect(Array.from(long).length).toBe(300);
  expect(long.endsWith(" (cópia)")).toBe(true);
});
