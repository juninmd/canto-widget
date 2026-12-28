type Due = { at: number; run: () => void; timer: ReturnType<typeof setTimeout> };
const waiting = new Set<Due>();

/** `setTimeout` that `flushDue` can also run: macOS suspends the timers of a window without focus. */
export function after(ms: number, run: () => void): () => void {
  const due: Due = { at: Date.now() + ms, run, timer: setTimeout(() => fire(due), ms) };
  waiting.add(due);
  return () => drop(due);
}

function drop(due: Due) {
  clearTimeout(due.timer);
  waiting.delete(due);
}

function fire(due: Due) {
  drop(due);
  due.run();
}

/** Runs what is already late; the shell's own beat calls it. */
export function flushDue(now = Date.now()) {
  for (const due of [...waiting]) if (due.at <= now) fire(due);
}
