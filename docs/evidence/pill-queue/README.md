# Fila da pílula — evidência visual

Dados 100% fictícios (`482913`, `Loja Aurora`, `Planejamento da sprint`, `Sala Orion`).

- `before.png` — `main` sem a fila: só o código, sem pista da reunião em 1 min nem do foco.
- `after-1-of-3.png` — código + chip `1/3 ›` ao lado de **Copiar**.
- `after-2-of-3.png` — segundo clique: `Planejamento da sprint · em 1 min` + **Entrar** + `2/3 ›`.
- `after-3-of-3.png` — terceiro clique: anel de foco + cronômetro + título + `3/3 ›`.

Gerado por `scripts/media/pillqueue.media.ts` com `CANTO_MEDIA_PORT=1431 bunx playwright test --config scripts/media/playwright.config.ts scripts/media/pillqueue.media.ts` (o `before.png` foi capturado antes da mudança de comportamento).
