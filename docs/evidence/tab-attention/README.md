# Contadores de pendências nas abas — evidência visual

Dados 100% fictícios (`scripts/media/data-forge.ts`, `scripts/media/data-ops.ts`, `scripts/media/data-alerts.ts` e
`e2e/agentsFixture.ts`, com o convite `Planejamento do trimestre` montado no spec). Nenhum cofre real é aberto; todo o
IPC é mockado pelo `fullScene`, com relógio congelado em `2026-10-09T10:06` (`America/Sao_Paulo`, `pt-BR`).

- `before.png` — `main` sem a mudança: a barra de abas não mostra nenhuma pendência, mesmo com revisão atrasada, CI
  falhando, 27 e-mails não lidos, dois avisos de agenda e um agente esperando.
- `after.png` — a branch: a barra horizontal numera **Agenda 2**, **Gmail 27**, **GitHub 3** e **GitLab 2**, e o botão
  **mais** ganha um ponto para as abas escondidas (Agentes com 1).
- `after-dock.png` — o layout dock com os contadores no canto dos ícones.
- `after-dock-grid.png` — a grade "todas as abas" aberta, com o contador de **Agentes 1** e os demais.

As capturas usam viewport 420×580 com `deviceScaleFactor: 2` → PNGs 840×1160, geradas por
`scripts/media/tabattention.media.ts` com
`CANTO_MEDIA_PORT=1461 CANTO_SHOT=before bunx playwright test --config scripts/media/playwright.config.ts scripts/media/tabattention.media.ts`
(o `before.png` foi capturado no `main` antes da mudança de comportamento) e depois `CANTO_SHOT=after` na branch.

| Antes | Depois |
|---|---|
| ![Antes: barra de abas sem contadores](before.png) | ![Depois: contadores em Agenda, Gmail, GitHub, GitLab e ponto no menu mais](after.png) |

O `after.png` também está em `docs/prints/app/227-abas-pendencias.png` e no `README.md`.
