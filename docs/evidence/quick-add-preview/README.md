# Prévia do que a captura vai criar — evidência visual

Dados 100% fictícios (`Enviar relatório amanhã às 14h30 !alta`, `Daily` etc., do fixture
`scripts/media/data-vault.ts`). Nenhum cofre real é aberto.

- `before.png` — `main` sem a mudança: depois de digitar a linha no campo de nova tarefa, nada indica o dia,
  o horário e a prioridade que o parser entendeu; só os chips estáticos de "atalhos".
- `after.png` — a branch: a linha `será criada: sáb., 10/10 · 14:30 · alta` aparece logo abaixo do campo, acima dos
  atalhos, mostrando o que o Enter vai criar.

Gerado por `scripts/media/quickpreview.media.ts` com
`CANTO_MEDIA_PORT=1481 CANTO_SHOT=before bunx playwright test --config scripts/media/playwright.config.ts scripts/media/quickpreview.media.ts`
(o `before.png` foi capturado no `main` antes da mudança de comportamento) e depois `CANTO_SHOT=after` na branch.
