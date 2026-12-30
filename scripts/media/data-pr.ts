import type { PrCommit, PrConvEntry, PrDetail, PrFile, PrJob, PrMeta } from "../../src/lib/api";
import { CI_FAILED } from "./data-alerts";
import { face } from "./data-event";

const job = (name: string, state: PrJob["state"], seconds: number): PrJob => ({ name, state, seconds, url: "https://github.com/acme/atlas/actions/runs/1", stage: "", label: "" });

const BODY = `## Resumo

- Cada tentativa do webhook alocava um \`Vec<Attempt>\` em \`Retry::next\` (\`crates/billing/src/retry.rs\`); agora \`push_attempt\` reusa \`self.scratch\`.
- O backoff exponencial continua **igual**, com teto de 5 min.

## Medição

| Cena | Antes | Depois |
|---|---:|---:|
| 100 cobranças | 412 allocs | **0** |
| 10 mil cobranças | 3 180 allocs | **0** |

## Prints

| Antes | Depois |
|---|---|
| ![Antes](https://github.com/acme/atlas/blob/perf/zero-alloc-retry/docs/antes.png?raw=true) | ![Depois](https://github.com/acme/atlas/blob/perf/zero-alloc-retry/docs/depois.png?raw=true) |

\`\`\`diff
- let tries: Vec<Attempt> = plan.iter().collect();
+ self.scratch.clear();
+ push_attempt(&mut self.scratch, plan);
\`\`\`

> [!WARNING]
> Rode \`0042_retry_cursor\` antes do deploy.

<details>
<summary>Como testar</summary>

- [x] \`cargo test -p billing\`
- [ ] Pressionar <kbd>Ctrl</kbd> + <kbd>R</kbd> na página de cobranças

</details>`;

const DETAIL: PrDetail = {
  body: BODY, head_branch: "perf/zero-alloc-retry", base_branch: "main", changed_files: 3,
  reviewers: [{ login: "bruno-exemplo", state: "approved" }, { login: "carla-exemplo", state: "changes" }, { login: "davi-exemplo", state: "pending" }],
  jobs: [job("lint", "success", 41), job("lint", "failure", 38), job("sast / SAST (trufflehog + trivy + semgrep + zizmor)", "success", 96), job("base-actions / validate", "success", 12), job("scan / scan", "success", 54), job("lint", "failure", 44), job("test", "success", 187)],
};
const META: PrMeta = {
  title: CI_FAILED.title, state: "open", draft: false, conflict: false, author: "ana-exemplo", author_avatar: "", created_at: "2026-10-09T12:00:00Z", body: BODY,
  labels: [{ name: "performance", color: "1d76db" }, { name: "faturamento", color: "0e8a16" }], assignees: ["ana-exemplo"], milestone: "Outubro", merge_methods: ["squash"],
  reactions: [{ id: 1, emoji: "🚀", user: "bruno-exemplo" }, { id: 2, emoji: "🚀", user: "davi-exemplo" }, { id: 3, emoji: "👀", user: "carla-exemplo" }],
};
const comment = (id: number, author: string, body: string, more: Partial<PrConvEntry> = {}): PrConvEntry => ({
  id, author, bot: false, body, created_at: "2026-10-09T15:00:00Z", url: "https://github.com/acme/atlas/pull/479", path: "", line: 0, hunk: "", reply: false, thread: "", resolved: false, resolvable: false, reactions: [], ...more,
});
const TALK = [
  comment(1, "bruno-exemplo", "Medi aqui com a carga de sexta: **zero** alocações no caminho quente.", { reactions: [{ emoji: "👍", count: 2 }] }),
  comment(2, "carla-exemplo", "Dá para limpar o buffer antes do primeiro uso também?", { path: "crates/billing/src/retry.rs", line: 42, thread: "2", hunk: "@@ -38,6 +38,7 @@\n     let plan = self.plan(now);\n+    self.scratch.clear();\n     push_attempt(&mut self.scratch, plan);" }),
];
const COMMITS: PrCommit[] = [
  { sha: "4f1c9ab", title: "perf(webhook): reuse one buffer for every billing retry", author: "ana-exemplo", created_at: "2026-10-09T12:00:00Z", url: "https://github.com/acme/atlas/commit/4f1c9ab" },
  { sha: "b07e2d3", title: "test(billing): cover ten thousand retries without allocating", author: "ana-exemplo", created_at: "2026-10-09T13:10:00Z", url: "https://github.com/acme/atlas/commit/b07e2d3" },
];
const FILES: PrFile[] = [
  { name: "crates/billing/src/retry.rs", status: "modified", additions: 18, deletions: 9, truncated: false, patch: "@@ -38,6 +38,7 @@ impl Retry {\n     let plan = self.plan(now);\n-    let tries: Vec<Attempt> = plan.iter().collect();\n+    self.scratch.clear();\n+    push_attempt(&mut self.scratch, plan);\n     self.send()" },
  { name: "crates/billing/tests/retry.rs", status: "added", additions: 64, deletions: 0, truncated: false, patch: "@@ -0,0 +1,2 @@\n+#[test]\n+fn ten_thousand_retries_do_not_allocate() {}" },
  { name: "migrations/0042_retry_cursor.sql", status: "added", additions: 6, deletions: 0, truncated: false, patch: "@@ -0,0 +1 @@\n+alter table retries add column cursor bigint;" },
];
const at = (login: string) => `https://avatars.githubusercontent.com/${login}`;
const FACES = { [at("ana-exemplo")]: face("#7dd3fc", "#f2c9a5", "#3b2415"), [at("bruno-exemplo")]: face("#86efac", "#d9a47c", "#2a1a10"), [at("carla-exemplo")]: face("#c4b5fd", "#e9b996", "#7a2f16"), [at("davi-exemplo")]: face("#fcd34d", "#c98e62", "#1d1512") };
/** The chart a print of the description shows. */
const CHART = `data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="675" viewBox="0 0 480 270"><rect width="480" height="270" fill="#0f172a"/><g fill="none" stroke="#334155"><path d="M40 60h400M40 120h400M40 180h400"/></g><g fill="#38bdf8"><rect x="60" y="150" width="40" height="70" rx="4"/><rect x="130" y="120" width="40" height="100" rx="4"/><rect x="200" y="135" width="40" height="85" rx="4"/><rect x="270" y="90" width="40" height="130" rx="4"/><rect x="340" y="60" width="40" height="160" rx="4"/></g></svg>')}`;
/** What GitHub says about the pull request of `CI_FAILED`. */
export const PR_ANSWERS = { github_pr_detail: DETAIL, github_pr_meta: META, github_pr_conversation: TALK, github_pr_commits: COMMITS, github_pr_files: FILES, repo_avatars: FACES, forge_image: CHART };
