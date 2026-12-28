# Tarefas: cada resultado mostra por que combinou — evidência visual

Dados 100% fictícios do fixture `TASKS`/`NOTES` em `scripts/media/data-vault.ts` (`Revisar o PR do filtro de relatórios`,
`Responder o time sobre a estimativa da migração`, `Enviar relatório semanal`, `Marcar consulta de rotina`, `Daily`).
Nenhum cofre real é aberto; o relógio fica congelado em `2026-10-09T10:06` (`scripts/media/stage.ts`).

- `before.png` — `origin/main` (`cd6a898`) antes da mudança: o campo de busca de Tarefas filtra por `relat`, mostra as
  quatro linhas (o `Daily` some), mas os títulos aparecem sem `<mark>` e nada explica que o termo veio de uma subtarefa
  ou do contexto.
- `after.png` — a branch `feat/tasks/search-match-hints`: `relat` fica destacado nos títulos e nas linhas
  `↳ subtarefa:` (da tarefa `Responder o time...`) e `↳ contexto:` (da tarefa `Marcar consulta de rotina`), ignorando
  acentos e maiúsculas.
- O script liga o modo compacto pela própria interface (`compacto`) para que as quatro linhas caibam na janela
  420×580; o layout padrão e o modo compacto seguem cobertos pelo e2e `e2e/task-search-match.e2e.ts`.
- Capturas geradas por Playwright com `scripts/media/taskmatch.media.ts`: viewport 420×580, `deviceScaleFactor: 2`,
  `locale: pt-BR`, `timezoneId: America/Sao_Paulo` → PNGs RGBA 840×1160.

Comandos exatos:

```bash
CANTO_MEDIA_PORT=1501 CANTO_SHOT=before bunx playwright test \
  --config scripts/media/playwright.config.ts scripts/media/taskmatch.media.ts
CANTO_MEDIA_PORT=1501 CANTO_SHOT=after bunx playwright test \
  --config scripts/media/playwright.config.ts scripts/media/taskmatch.media.ts
cp docs/evidence/task-search-match/after.png docs/prints/app/203-tarefas-por-que-combinou.png
```

| Antes | Depois |
|---|---|
| ![Antes: resultados sem destaque nem motivo](before.png) | ![Depois: trecho destacado e linha ↳ subtarefa/contexto](after.png) |
