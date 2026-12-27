// Canto: tells the widget that a session ended or is waiting for you. It sends the session id and the folder, nothing
// that was written in it. Written by Canto; it leaves when you remove the account there.
import { spawn } from "node:child_process";

const PROGRAM = "__PROGRAM__";
const ACCOUNT = "__ACCOUNT__";

const last = new Map();

function tell(event, session, cwd) {
  if (!event || !session) return;
  // It repeats "busy" at every step; once is enough to know.
  if (event === "prompt" && last.get(session) === "prompt") return;
  last.set(session, event);
  try {
    const child = spawn(PROGRAM, ["--agent-note", ACCOUNT, event], { stdio: ["pipe", "ignore", "ignore"], windowsHide: true });
    child.on("error", () => {});
    child.stdin.on("error", () => {});
    child.stdin.end(JSON.stringify({ session_id: session, cwd, at: Date.now() }));
    child.unref();
  } catch {
    // Canto is gone or busy: OpenCode goes on.
  }
}

const FIRST = { "permission.asked": "waiting", "question.asked": "waiting", "permission.replied": "tool", "question.replied": "tool", "session.idle": "done" };
const SECOND = {
  "session.execution.started": "prompt",
  "session.execution.succeeded": "done",
  "session.execution.failed": "done",
  "session.execution.interrupted": "end",
  "permission.asked": "waiting",
  "permission.replied": "tool",
};

/** A session a session opened: its end is not the end of the answer. */
const inner = new Map();

export default {
  id: "canto",
  // OpenCode 2
  setup(ctx) {
    if (!ctx.event?.subscribe) return;
    const here = ctx.location?.directory;
    const isInner = async (id) => {
      if (!inner.has(id)) {
        const found = await Promise.resolve(ctx.session?.get?.({ sessionID: id })).catch(() => null);
        inner.set(id, !!(found?.parentID ?? found?.data?.parentID));
      }
      return inner.get(id);
    };
    void (async () => {
      for await (const e of ctx.event.subscribe()) {
        const event = SECOND[e.type];
        const session = e.data?.sessionID;
        const cwd = e.location?.directory ?? here;
        if (!event || !session || (here && cwd !== here)) continue;
        if (event === "waiting" || event === "tool" || !(await isInner(session))) tell(event, session, cwd);
      }
    })().catch(() => {});
  },
  // OpenCode 1
  async server({ directory }) {
    return {
      event: async ({ event }) => {
        const p = event.properties ?? {};
        if (event.type === "session.created" || event.type === "session.updated") inner.set(p.info?.id, !!p.info?.parentID);
        const kind = event.type === "session.status" && p.status?.type === "busy" ? "prompt" : FIRST[event.type];
        if (kind && !((kind === "done" || kind === "prompt") && inner.get(p.sessionID))) tell(kind, p.sessionID, directory);
      },
    };
  },
};
