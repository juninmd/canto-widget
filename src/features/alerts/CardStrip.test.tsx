import { afterEach, expect, test } from "bun:test";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import type { AgendaItem } from "../../lib/api";
import { t } from "../../i18n";
import CardStrip from "./CardStrip";
import type { AlertCardData, Provider } from "./alertGroups";

const item = (id: string): AgendaItem => ({ id, title: id, link: "", start: "", end: "", all_day: false, location: "", meet: "" });
const card = (id: string, provider: Provider): AlertCardData => ({
  id,
  provider,
  ref: null,
  events: [item(id)],
  open: [item(id)],
  head: item(id),
  tone: "muted",
  priority: 0,
});

afterEach(cleanup);

// The selected card sits in a collapsed group, so it is not in the visible list.
const strip = (picked: string[]) =>
  render(
    <CardStrip
      cards={[card("a1", "github"), card("a2", "github"), card("a3", "github"), card("h1", "gitlab")]}
      selected="h1"
      onSelect={(id) => picked.push(id)}
      vertical={false}
      collapsed={new Set<Provider>(["gitlab"])}
      onToggle={() => {}}
    />,
  );

test("previous from a hidden selection lands on the last visible card", () => {
  const picked: string[] = [];
  strip(picked);
  fireEvent.click(screen.getByRole("button", { name: t("alert.prev") }));
  expect(picked).toEqual(["a3"]);
});

test("next from a hidden selection lands on the first visible card", () => {
  const picked: string[] = [];
  strip(picked);
  fireEvent.click(screen.getByRole("button", { name: t("alert.next") }));
  expect(picked).toEqual(["a1"]);
});
