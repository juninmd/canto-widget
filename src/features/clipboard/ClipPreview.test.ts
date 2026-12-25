import { expect, test } from "bun:test";
import { readable } from "./ClipPreview";

test("JSON is indented for reading, and everything else is shown as copied", () => {
  expect(readable('{"a":1,"b":[2]}')).toBe('{\n  "a": 1,\n  "b": [\n    2\n  ]\n}');
  expect(readable("SELECT  1;")).toBe("SELECT  1;");
  expect(readable('{"cut": tr')).toBe('{"cut": tr');
});

test("a number too long for JavaScript is shown as copied, never rounded", () => {
  const text = '{"id":12345678901234567890}';
  expect(readable(text)).toBe(text);
});
