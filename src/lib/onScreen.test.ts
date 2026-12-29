import { afterEach, beforeEach, expect, test } from "bun:test";

type Entry = { target: Element; isIntersecting: boolean };
let report: (entries: Entry[]) => void = () => {};
let made = 0;
const observed = new Set<Element>();
const real = globalThis.IntersectionObserver;

beforeEach(() => {
  made = 0;
  observed.clear();
  globalThis.IntersectionObserver = class {
    constructor(run: (entries: Entry[]) => void) {
      made++;
      report = run;
    }
    observe(el: Element) {
      observed.add(el);
    }
    unobserve(el: Element) {
      observed.delete(el);
    }
  } as unknown as typeof IntersectionObserver;
});
afterEach(() => void (globalThis.IntersectionObserver = real));

test("each icon is marked while scrolled away, all through one observer", async () => {
  // A copy of its own: the shared one may already hold another test's observer.
  const { markAway } = (await import(`./onScreen.ts?${Date.now()}`)) as typeof import("./onScreen");
  const [a, b] = [document.createElement("i"), document.createElement("i")];
  const stop = markAway(a);
  markAway(b);
  expect(made).toBe(1);
  report([{ target: a, isIntersecting: false }, { target: b, isIntersecting: true }]);
  expect(a.hasAttribute("data-away")).toBe(true);
  expect(b.hasAttribute("data-away")).toBe(false);
  report([{ target: a, isIntersecting: true }]);
  expect(a.hasAttribute("data-away")).toBe(false);
  stop?.();
  expect(observed.has(a)).toBe(false);
  expect(observed.has(b)).toBe(true);
});
