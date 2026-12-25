import { expect, test } from "bun:test";
import type { Routine } from "../../lib/api";
import { daysLabel, draftOf, formOf, missing, newStep, programName, ruleOf, suggestedTitle, type RoutineForm } from "./routineModel";

const form = (extra: Partial<RoutineForm> = {}): RoutineForm => ({ title: "Começar o dia", time: "08:30", days: [1, 2, 3, 4, 5], monthDay: null, auto: true, steps: [], ...extra });

test("the days picked become the simplest rule, the same the Tarefas tab offers", () => {
  expect(ruleOf([6, 5, 4, 3, 2, 1, 0], null)).toEqual({ repeat: { tipo: "diaria" }, extended_repeat: null });
  expect(ruleOf([5, 4, 3, 2, 1], null).repeat).toEqual({ tipo: "dias_uteis" });
  expect(ruleOf([0], null).repeat).toEqual({ tipo: "semanal", dia: 0 });
  expect(ruleOf([5, 1], null)).toEqual({ repeat: null, extended_repeat: { tipo: "specific_days", days: [1, 5] } });
  expect(ruleOf([1], 31)).toEqual({ repeat: null, extended_repeat: { tipo: "monthly", day: 31 } });
});

test("a rule reads back as days, in words", () => {
  const label = (days: number[], month: number | null = null) => daysLabel(ruleOf(days, month));
  expect([label([0, 1, 2, 3, 4, 5, 6]), label([1, 2, 3, 4, 5]), label([1, 5]), label([], 5)]).toEqual([
    "todo dia", "dias úteis", "seg, sex", "todo dia 5 do mês",
  ]);
});

test("a step without a name takes it from where it goes", () => {
  expect(suggestedTitle(newStep("page", { url: "www.github.com/pulls" }))).toBe("Abrir github.com");
  expect(suggestedTitle(newStep("program", { path: "C:\\Programas\\Slack.lnk" }))).toBe("Abrir Slack");
  expect(suggestedTitle(newStep("webhook", { savedHost: "ci.example" }))).toBe("Chamar ci.example");
  expect(suggestedTitle(newStep("manual"))).toBe("");
  expect([programName("/Applications/Visual Studio Code.app"), programName("/usr/bin/code")]).toEqual(["Visual Studio Code", "code"]);
});

test("the save button names the first thing missing", () => {
  expect(missing(form({ title: " " }))).toBe("Dê um nome à rotina.");
  expect(missing(form({ days: [] }))).toBe("Escolha pelo menos um dia.");
  expect(missing(form({ days: [], monthDay: 3 }))).toBeNull();
  expect(missing(form({ steps: [newStep("page", { url: "github.com" }), newStep("program")] }))).toBe("Escolha o programa do passo 2.");
  expect(missing(form({ steps: [newStep("page", { url: "http://" })] }))).toBe("Falta um endereço válido no passo 1.");
  expect(missing(form({ steps: [newStep("webhook")] }))).toBe("Falta um endereço válido no passo 1.");
  expect(missing(form({ steps: [newStep("manual")] }))).toBe("Escreva o que fazer no passo 1.");
});

test("editing a webhook without touching it sends no address and no secret, which keeps the saved ones", () => {
  const routine = {
    series: "r", title: "Deploy", time: null, repeat: { tipo: "diaria" }, extended_repeat: null, auto: false,
    steps: [{ id: "s1", title: "Chamar", done: false }],
    actions: { s1: { kind: "webhook", method: "PUT", host: "ci.example", body: "{}", header: "X-Token", has_secret: true } },
  } as unknown as Routine;
  const back = formOf(routine);
  expect(missing(back)).toBeNull();
  expect(draftOf(back)).toEqual({
    title: "Deploy", time: null, repeat: { tipo: "diaria" }, extended_repeat: null,
    steps: [{ id: "s1", title: "Chamar", action: { kind: "webhook", method: "PUT", url: null, body: "{}", header: "X-Token", secret: null } }],
  });
  back.steps[0].header = "";
  expect(draftOf(back).steps[0].action).toMatchObject({ header: "", secret: "" });
});
