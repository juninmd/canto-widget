# Números do Resumo do dia abrem o bloco que contam — evidência visual

Dados 100% fictícios (`Revisar o PR do filtro de relatórios`, `Responder o time sobre a estimativa da migração`,
`Enviar relatório semanal` etc., do fixture `TASKS` em `scripts/media/data-vault.ts`; convite `Planejamento da sprint`
com `response: "needsAction"` montado no spec sobre a agenda de `scripts/media/data-agenda.ts`; PRs e CI falhando de
`scripts/media/data-forge.ts`). Nenhum cofre real é aberto; todo o IPC é mockado pelo `fullScene` com o relógio congelado
em `2026-10-09T10:06` (`America/Sao_Paulo`, `pt-BR`).

- `before.png` — `main` sem a mudança: com **Tarefas** e **Agenda** recolhidas, clicar no número de **tarefas** rola até
  o cabeçalho mas o bloco continua fechado; **reuniões** mostra `0` e fica desabilitado mesmo havendo um convite sem
  resposta.
- `after.png` — a branch: o mesmo clique abre **Tarefas** e mostra as tarefas fictícias; **reuniões** passa a mostrar `1`
  e **revisões** mostra `6` (5 revisões + 1 CI falhando) em vermelho.
- `after-invites.png` — depois de clicar em **reuniões**: o bloco **Agenda** abre e mostra o convite
  `Planejamento da sprint` com o selo `sem resposta`.

As três capturas usam viewport 420×580 com `deviceScaleFactor: 2` → PNGs 840×1160, geradas por
`scripts/media/briefstat.media.ts` com
`CANTO_MEDIA_PORT=1461 CANTO_SHOT=before bunx playwright test --config scripts/media/playwright.config.ts scripts/media/briefstat.media.ts`
(o `before.png` foi capturado no `main` antes da mudança de comportamento) e depois `CANTO_SHOT=after` na branch.

| Antes | Depois |
|---|---|
| ![Antes: número de tarefas clicado não abre o bloco recolhido](before.png) | ![Depois: número de tarefas clicado abre o bloco com a lista](after.png) |

O `after.png` também está em `docs/prints/app/202-resumo-atalhos-blocos.png` e no bloco da Home no `README.md`.
