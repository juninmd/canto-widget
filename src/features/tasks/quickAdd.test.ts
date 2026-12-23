import { describe, expect, test } from "bun:test";
import { parseQuickTask } from "./quickAdd";

describe("parseQuickTask", () => {
  test("'às' followed by an hour becomes the reminder time", () => {
    expect(parseQuickTask("Daily às 9h30")).toEqual({ title: "Daily", time: "09:30" });
    expect(parseQuickTask("às 14h ligar para o banco")).toEqual({ title: "ligar para o banco", time: "14:00" });
    expect(parseQuickTask("Revisão as 16:45")).toEqual({ title: "Revisão", time: "16:45" });
  });

  test("a bare HH:MM anywhere in the title is a time", () => {
    expect(parseQuickTask("Deploy 18:00 em produção")).toEqual({ title: "Deploy em produção", time: "18:00" });
  });

  test("durations and numbers are not mistaken for a reminder", () => {
    expect(parseQuickTask("Estudar 2h de Rust")).toEqual({ title: "Estudar 2h de Rust", time: null });
    expect(parseQuickTask("Revisar PR 14")).toEqual({ title: "Revisar PR 14", time: null });
    expect(parseQuickTask("Placar 3:1 no jogo")).toEqual({ title: "Placar 3:1 no jogo", time: null });
  });

  test("the English UI's 'at' and am/pm work like 'às'", () => {
    expect(parseQuickTask("Daily at 9:30")).toEqual({ title: "Daily", time: "09:30" });
    expect(parseQuickTask("Daily at 9:30am")).toEqual({ title: "Daily", time: "09:30" });
    expect(parseQuickTask("Call the bank at 2 pm")).toEqual({ title: "Call the bank", time: "14:00" });
    expect(parseQuickTask("Deploy 11:15 p.m.")).toEqual({ title: "Deploy", time: "23:15" });
  });
  test("12 am is midnight and 12 pm is noon, never the other way round", () => {
    expect(parseQuickTask("Backup 12:00 am")).toEqual({ title: "Backup", time: "00:00" });
    expect(parseQuickTask("Lunch at 12pm")).toEqual({ title: "Lunch", time: "12:00" });
  });
  test("am/pm only applies to a 12-hour clock, and words starting with 'am' are not a suffix", () => {
    expect(parseQuickTask("Plantão 13 pm")).toEqual({ title: "Plantão 13 pm", time: null });
    expect(parseQuickTask("Jantar com 5 amigos")).toEqual({ title: "Jantar com 5 amigos", time: null });
  });
  test("impossible times and a title made only of the time are left alone", () => {
    expect(parseQuickTask("Plantão às 25h")).toEqual({ title: "Plantão às 25h", time: null });
    expect(parseQuickTask("Algo 10:75")).toEqual({ title: "Algo 10:75", time: null });
    expect(parseQuickTask("às 9h")).toEqual({ title: "às 9h", time: null });
  });

  test("!alta, !média and !baixa set the priority and leave the title", () => {
    expect(parseQuickTask("Enviar relatório !alta")).toEqual({ title: "Enviar relatório", time: null, priority: "high" });
    expect(parseQuickTask("!média Revisar PR às 15h")).toEqual({ title: "Revisar PR", time: "15:00", priority: "medium" });
    expect(parseQuickTask("Regar plantas !Baixa")).toEqual({ title: "Regar plantas", time: null, priority: "low" });
    expect(parseQuickTask("Deploy !1")).toEqual({ title: "Deploy", time: null, priority: "high" });
  });

  test("an exclamation that is not a priority stays in the title", () => {
    expect(parseQuickTask("Comemorar!!")).toEqual({ title: "Comemorar!!", time: null });
    expect(parseQuickTask("Ler !importante")).toEqual({ title: "Ler !importante", time: null });
    // A priority token with nothing else is not a title; the caller asks for one instead of saving "!alta".
    expect(parseQuickTask("!alta")).toEqual({ title: "", time: null, priority: "high" });
  });
});

describe("parseQuickTask day tokens", () => {
  const now = new Date(2026, 10, 16, 10, 0); // Monday 16/11/2026
  test("amanhã with a time targets tomorrow", () => {
    expect(parseQuickTask("Pagar boleto amanhã às 9h", now)).toEqual({ title: "Pagar boleto", time: "09:00", day: "2026-11-17" });
  });
  test("weekday names mean the next occurrence", () => {
    expect(parseQuickTask("Reunião qua", now).day).toBe("2026-11-18");
    expect(parseQuickTask("Reunião seg", now).day).toBe("2026-11-23");
  });
  test("dd/mm rolls to next year when already past and rejects invalid dates", () => {
    expect(parseQuickTask("Festa 25/12", now).day).toBe("2026-12-25");
    expect(parseQuickTask("Aniversário 03/02", now).day).toBe("2027-02-03");
    expect(parseQuickTask("Algo 31/02", now)).toEqual({ title: "Algo 31/02", time: null });
  });
  test("29/02 waits for the next leap year instead of giving up on the first non-leap year", () => {
    expect(parseQuickTask("Viagem 29/02", now)).toEqual({ title: "Viagem", time: null, day: "2028-02-29" });
  });
  test("unknown tokens stay in the title and combine with priority", () => {
    expect(parseQuickTask("Comprar pão depois", now)).toEqual({ title: "Comprar pão depois", time: null });
    expect(parseQuickTask("Ligar amanhã !alta", now)).toEqual({ title: "Ligar", time: null, priority: "high", day: "2026-11-17" });
  });
  test("the words that lead to a day leave the title with it", () => {
    expect(parseQuickTask("Entregar relatório na sexta-feira", now)).toEqual({ title: "Entregar relatório", time: null, day: "2026-11-20" });
    expect(parseQuickTask("Pagar IPVA até dia 25/12", now)).toEqual({ title: "Pagar IPVA", time: null, day: "2026-12-25" });
    expect(parseQuickTask("Amanhã, ligar para o banco", now)).toEqual({ title: "ligar para o banco", time: null, day: "2026-11-17" });
    expect(parseQuickTask("Ligar para o banco, amanhã", now)).toEqual({ title: "Ligar para o banco", time: null, day: "2026-11-17" });
    expect(parseQuickTask("Dentista terça às 15h", now)).toEqual({ title: "Dentista", time: "15:00", day: "2026-11-17" });
  });
  test("a weekday name used as an ordinary word stays in the title", () => {
    for (const title of ["Segunda via do boleto", "Ter paciência com o build", "Revisar quinta versão", "Ler Dom Casmurro", "Segunda a sexta sem reunião"]) {
      expect(parseQuickTask(title, now)).toEqual({ title, time: null });
    }
  });
  test("fractions and instalments are not dates", () => {
    for (const title of ["Comprar 1/2 kg de café", "Pagar parcela 3/12", "1/2 xícara de açúcar"]) {
      expect(parseQuickTask(title, now)).toEqual({ title, time: null });
    }
  });
  test("a range reminds at its start and keeps the end in the title", () => {
    expect(parseQuickTask("Reunião 9h às 10h", now)).toEqual({ title: "Reunião 9h às 10h", time: "09:00" });
    expect(parseQuickTask("Aula das 19h30 às 21h quarta", now)).toEqual({ title: "Aula das 19h30 às 21h", time: "19:30", day: "2026-11-18" });
    expect(parseQuickTask("Estudar 2h às 14h", now)).toEqual({ title: "Estudar 2h", time: "14:00" });
  });
  test("a day word alone is kept as the title", () => {
    expect(parseQuickTask("amanhã", now)).toEqual({ title: "amanhã", time: null });
  });
});

describe("parseQuickTask weekdays in English and Spanish", () => {
  const now = new Date(2026, 10, 16, 10, 0); // Monday 16/11/2026

  test("English weekday names set the day like the Portuguese ones", () => {
    expect(parseQuickTask("Call mom friday", now)).toEqual({ title: "Call mom", time: null, day: "2026-11-20" });
    expect(parseQuickTask("Meeting on Monday at 3pm", now)).toEqual({ title: "Meeting", time: "15:00", day: "2026-11-23" });
    expect(parseQuickTask("Pay rent by Thu", now)).toEqual({ title: "Pay rent", time: null, day: "2026-11-19" });
  });

  test("Spanish weekday names set the day", () => {
    expect(parseQuickTask("Llamar lunes", now)).toEqual({ title: "Llamar", time: null, day: "2026-11-23" });
    expect(parseQuickTask("Dentista viernes 10:00", now)).toEqual({ title: "Dentista", time: "10:00", day: "2026-11-20" });
    expect(parseQuickTask("Clase miércoles", now)).toEqual({ title: "Clase", time: null, day: "2026-11-18" });
  });

  test("short English forms that are also words stay in the title", () => {
    expect(parseQuickTask("Buy sun cream", now)).toEqual({ title: "Buy sun cream", time: null });
    expect(parseQuickTask("Fix the chair I sat on", now)).toEqual({ title: "Fix the chair I sat on", time: null });
    expect(parseQuickTask("Gym sun 9:00", now)).toEqual({ title: "Gym", time: "09:00", day: "2026-11-22" });
  });
});
