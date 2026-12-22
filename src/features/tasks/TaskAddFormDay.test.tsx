import { afterEach, beforeEach, expect, mock, test } from "bun:test";
import { act } from "react";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";

type Call = { cmd: string; args?: Record<string, unknown> };
const calls: Call[] = [];

mock.module("@tauri-apps/api/core", () => ({
  invoke: (cmd: string, args?: Record<string, unknown>) => {
    calls.push({ cmd, args });
    if (cmd === "task_add") return Promise.resolve({ id: "t1", title: args?.title, done: false });
    return Promise.resolve(null);
  },
}));

const { default: TaskAddForm } = await import("./TaskAddForm");
const { ToastProvider } = await import("../../lib/toast");

// The parser resolves "amanhã" against the real clock, so the expectation is built the same way.
const ymd = (d: Date) => {
  const p = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
};
const now = new Date();
const todayStr = ymd(now);
const tomorrowStr = ymd(new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1));

function mount() {
  render(
    <ToastProvider>
      <TaskAddForm today={todayStr} reload={async () => {}} onError={() => {}} />
    </ToastProvider>,
  );
  return screen.getByPlaceholderText(/nova tarefa/) as HTMLInputElement;
}

async function submit(field: HTMLInputElement, text: string) {
  await act(async () => {
    fireEvent.change(field, { target: { value: text } });
    fireEvent.submit(field.closest("form")!);
  });
}

const taskAdds = () => calls.filter((c) => c.cmd === "task_add").map((c) => c.args);

beforeEach(() => {
  calls.length = 0;
});
afterEach(cleanup);

test("a day token in quick-add saves the task on that day, not on the list's current day", async () => {
  const field = mount();
  await submit(field, "Pagar boleto amanha as 9h");
  expect(taskAdds()).toEqual([{ title: "Pagar boleto", day: tomorrowStr }]);
  expect(calls.find((c) => c.cmd === "task_set_schedule")?.args).toEqual({ id: "t1", time: "09:00", repeat: null });
});

test("without a day token the task is saved on the list's current day", async () => {
  const field = mount();
  await submit(field, "Pagar boleto");
  expect(taskAdds()).toEqual([{ title: "Pagar boleto", day: todayStr }]);
});

test("a task that went to another day says where it went", async () => {
  const field = mount();
  await submit(field, "Pagar boleto amanha");
  const [, month, day] = tomorrowStr.split("-");
  expect(screen.getByText(new RegExp(`Tarefa criada para .*${day}/${month}`))).toBeTruthy();
  cleanup();
  await submit(mount(), "Pagar boleto");
  expect(screen.queryByText(/Tarefa criada/) === null).toBe(true);
});
