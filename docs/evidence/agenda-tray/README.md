# Bandeja "Sem horário" com horário visível e agendar todas — evidência visual

Dados 100% fictícios (`Responder o time sobre a estimativa da migração`, `Marcar consulta de rotina`,
`Planejamento da sprint`, `Café com fornecedor` etc., dos fixtures `scripts/media/data-vault.ts` e
`scripts/media/data-agenda.ts`). Nenhum cofre real é aberto.

- `before.png` — `main` sem a mudança: os chips da bandeja não mostram horário (só no tooltip) e não há botão de agendar todas.
- `after.png` — a branch: os chips mostram `· 11:15` e `· 11:45` e o cabeçalho traz **agendar todas (2)**.
- `after-scheduled.png` — depois do clique: a bandeja some, as duas tarefas aparecem na linha do dia em `11:15–11:45` e `11:45–12:15`, e o aviso confirma `2 tarefas agendadas no primeiro tempo livre`.

Gerado por `scripts/media/agendatray.media.ts` com
`CANTO_MEDIA_PORT=1461 CANTO_SHOT=before bunx playwright test --config scripts/media/playwright.config.ts scripts/media/agendatray.media.ts`
(o `before.png` foi capturado no `main` antes da mudança de comportamento) e depois `CANTO_SHOT=after` na branch.
