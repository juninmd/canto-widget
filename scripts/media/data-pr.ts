import type { PrDetail, PrJob, PrMeta } from "../../src/lib/api";
import { CI_FAILED } from "./data-alerts";

const job = (name: string, state: PrJob["state"], seconds: number): PrJob => ({ name, state, seconds, url: "https://github.com/acme/atlas/actions/runs/1", stage: "", label: "" });

const BODY = `## Resumo

- Cada tentativa do webhook alocava um \`Vec<Attempt>\` em \`Retry::next\` (\`crates/billing/src/retry.rs\`); agora \`push_attempt\` reusa \`self.scratch\`.
- O backoff exponencial continua **igual**, com teto de 5 min.

## Medição

| Cena | Antes | Depois |
|---|---:|---:|
| 100 cobranças | 412 allocs | **0** |
| 10 mil cobranças | 3 180 allocs | **0** |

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
  body: BODY, head_branch: "perf/zero-alloc-retry", base_branch: "main", changed_files: 10, reviewers: [],
  jobs: [job("lint", "success", 41), job("lint", "failure", 38), job("sast / SAST (trufflehog + trivy + semgrep + zizmor)", "success", 96), job("base-actions / validate", "success", 12), job("scan / scan", "success", 54), job("lint", "failure", 44), job("test", "success", 187)],
};
const META: PrMeta = {
  title: CI_FAILED.title, state: "open", draft: false, conflict: false, author: "ana-exemplo", author_avatar: "", created_at: "2026-10-09T12:00:00Z", body: BODY,
  labels: [], assignees: [], milestone: "", merge_methods: ["squash"], reactions: [],
};
/** What GitHub says about the pull request of `CI_FAILED`. */
export const PR_ANSWERS = { github_pr_detail: DETAIL, github_pr_meta: META };
