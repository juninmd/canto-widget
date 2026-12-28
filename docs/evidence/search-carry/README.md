# Busca global leva o texto para Tarefas — evidência visual

Dados 100% fictícios (`Revisar o PR do filtro de relatórios`, `Enviar relatório semanal`, `Daily` etc., do fixture
`TASKS` em `scripts/media/data-vault.ts`). Nenhum cofre real é aberto.

- `before.png` — `main` sem a mudança: depois de escolher a tarefa no `Ctrl+K`, Tarefas abre com o campo
  "buscar tarefa ou subtarefa" vazio e todas as pendências do dia.
- `after.png` — a branch: Tarefas abre com `relat` no campo de busca e só as duas tarefas correspondentes
  (`Revisar o PR do filtro de relatórios`, `Enviar relatório semanal`); `Daily` some até limpar o campo.

Gerado por `scripts/media/searchcarry.media.ts` com
`CANTO_MEDIA_PORT=1431 CANTO_SHOT=before bunx playwright test --config scripts/media/playwright.config.ts scripts/media/searchcarry.media.ts`
(o `before.png` foi capturado no `main` antes da mudança de comportamento) e depois `CANTO_SHOT=after` na branch.
