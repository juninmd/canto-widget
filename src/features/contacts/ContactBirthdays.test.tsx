import { afterEach, expect, mock, test } from "bun:test";
import { cleanup, render, screen } from "@testing-library/react";
import type { Contact } from "../../lib/api";

mock.module("@tauri-apps/api/core", () => ({ invoke: () => Promise.resolve(null) }));

const { default: ContactBirthdays } = await import("./ContactBirthdays");

const TODAY = new Date(2026, 11, 5);

function birthdayPerson(year: number): Contact {
  return {
    id: "c1", name: "Marina Lopes", emails: [], phones: [], org: "", title: "", starred: false, link: "",
    nickname: "", department: "", addresses: [], urls: [], relations: [], note: "",
    birthday: { day: TODAY.getDate(), month: TODAY.getMonth() + 1, year },
  };
}

function renderWithAge(age: number) {
  render(
    <ContactBirthdays
      people={[birthdayPerson(TODAY.getFullYear() - age)]}
      photos={{}}
      today={TODAY}
      onOpen={() => {}}
      onShow={() => {}}
    />,
  );
}

afterEach(cleanup);

// Singular "ano" for a one-year-old; plural "anos" everywhere else.
test("a birthday at age 1 says \"faz 1 ano\", not the plural", () => {
  renderWithAge(1);
  expect(screen.getByText("faz 1 ano")).toBeTruthy();
  expect(screen.queryByText("faz 1 anos")).toBeNull();
});

test("a birthday at any other age keeps the plural", () => {
  renderWithAge(10);
  expect(screen.getByText("faz 10 anos")).toBeTruthy();
});
