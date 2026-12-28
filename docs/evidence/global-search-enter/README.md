# Busca global com Enter e destaque de resultados — evidência visual

Dados 100% fictícios (`Revisar o PR do filtro de relatórios`, `Enviar relatório semanal`, `Daily` etc., do fixture
`TASKS` em `scripts/media/data-vault.ts`, e notas/clipboard do mesmo arquivo). Nenhum cofre real é aberto; todo o IPC é
mockado pelo `fullScene` com o relógio congelado em `2026-10-09T10:06` (`America/Sao_Paulo`, `pt-BR`).

- `before.png` — `main` sem a mudança: o `Ctrl+K` com `relat` mostra linhas simples, sem destaque nos trechos que
  combinam e sem a dica de teclado no rodapé.
- `after.png` — a branch: os trechos `relat` ficam em `<mark>` em cada resultado e a dica persistente
  `↑↓ escolhe, Enter abre o primeiro resultado, Esc fecha` aparece na parte de baixo.

Ambas as capturas usam viewport 420×580 com `deviceScaleFactor: 2` → PNGs 840×1160, geradas por
`scripts/media/globalsearch.media.ts`:

```bash
CANTO_MEDIA_PORT=1491 CANTO_SHOT=before bunx playwright test \
  --config scripts/media/playwright.config.ts scripts/media/globalsearch.media.ts
```

(o `before.png` foi capturado no `main` antes da mudança de comportamento) e depois, na branch:

```bash
CANTO_MEDIA_PORT=1491 CANTO_SHOT=after bunx playwright test \
  --config scripts/media/playwright.config.ts scripts/media/globalsearch.media.ts
```

O `after.png` também está em `docs/prints/app/201-busca-global-enter.png` e no bloco de busca do `README.md`.

| Antes | Depois |
|---|---|
| ![Antes: resultados sem destaque e sem dica de teclado](before.png) | ![Depois: relat destacado em cada linha e dica de teclado no rodapé](after.png) |
